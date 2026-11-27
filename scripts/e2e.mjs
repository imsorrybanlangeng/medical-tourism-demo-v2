import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {chromium, webkit} from 'playwright-core';

const origin = process.env.CAREATLAS_URL || 'http://127.0.0.1:4173';
const artifacts = process.env.CAREATLAS_ARTIFACTS;
const server = process.env.CAREATLAS_URL ? null : spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});
const check = async selector => { await selector.waitFor({state:'visible'}); };
const button = (page, action, value) => page.locator(`[data-action="${action}"]${value ? `[data-value="${value}"]` : ''}`).first();
const routes = ['overview','destinations','services','hospitals','costs','planner','demo'];

async function ready() {
  for (let i=0; i<50; i++) {
    try { if ((await fetch(origin)).ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve,100));
  }
  throw new Error('Preview server did not start');
}

async function route(page,name) {
  await page.goto(origin + '/#' + name);
  await check(page.locator(`main[data-route="${name}"] #page-title`));
}

async function portableContext(browser, options={}) {
  const context=await browser.newContext(options);
  const external=[];
  await context.route('**/*', route => {
    const url=route.request().url();
    if (url.startsWith(origin+'/')) return route.continue();
    external.push(url);
    return route.abort();
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error => errors.push(error.message));
  return {context,page,errors,external};
}

async function fullWorkflow(browser, engine) {
  const {context,page,errors,external}=await portableContext(browser,{viewport:{width:1440,height:900}});
  await route(page,'overview');
  assert.match(await page.title(),/CareAtlas/);
  await page.locator('#overview-city').selectOption('chengdu');
  assert.equal(await page.locator('.count-bars li').count(),8);
  if (artifacts && engine === 'chrome') await page.screenshot({path:artifacts+'/overview.png',fullPage:true});

  await route(page,'destinations');
  await check(page.locator('#map-canvas[data-ready="true"]'));
  const sh=page.locator('.map-marker[data-value="shanghai"]');
  await check(sh);
  const initial=await sh.evaluate(el=>el.style.left);
  await button(page,'map-zoom','1.25').click();
  const zoomed=await sh.evaluate(el=>el.style.left);
  assert.notEqual(zoomed,initial);
  await button(page,'language').click();
  await check(page.locator('#map-canvas[data-ready="true"]'));
  assert.equal(await sh.evaluate(el=>el.style.left),zoomed);
  assert.equal(await sh.innerText(),'上海');
  await button(page,'map-reset').click();
  assert.equal(await sh.evaluate(el=>el.style.left),initial);
  await page.locator('#destination-query').fill('成都');
  assert.equal(await page.locator('#selected-city').innerText(),'成都');
  await button(page,'city-book','chengdu').click();
  await page.locator('#destination-saved').check();
  assert.equal(await page.locator('.directory-card').count(),1);
  await button(page,'reset-destination').click();
  await check(page.locator('.map-marker[data-value="beijing"]'));
  await page.locator('.map-marker[data-value="beijing"]').click();
  assert.equal(await page.locator('#selected-city').innerText(),'北京');
  await button(page,'city-compare','beijing').click();
  await button(page,'city-compare','shanghai').click();
  await button(page,'show-city-compare').click();
  assert.equal(await page.locator('dialog thead th').count(),3);
  await page.keyboard.press('Escape');
  await button(page,'language').click();
  if (artifacts && engine === 'chrome') await page.screenshot({path:artifacts+'/destinations.png',fullPage:true});

  await route(page,'hospitals');
  await page.locator('#hospital-query').fill('瑞金');
  assert.equal(await page.locator('.directory-card').count(),1);
  await button(page,'hospital-detail','ruijin').click();
  assert.match(await page.locator('#dialog-title').innerText(),/Ruijin/);
  await page.keyboard.press('Escape');
  await button(page,'reset-hospital').click();
  for (const id of ['ruijin','pumch','tongji-dental','huaxi']) await button(page,'hospital-compare',id).click();
  assert.equal(await page.locator('.selection-chip').count(),3);
  await button(page,'show-hospital-compare').click();
  assert.equal(await page.locator('dialog thead th').count(),4);
  await page.keyboard.press('Escape');

  await route(page,'costs');
  const total=()=>page.locator('#calc-budget .budget-total').innerText();
  const initialTotal=await total();
  await page.locator('#calculator-nights').fill('8');
  assert.notEqual(await total(),initialTotal);
  await page.locator('#shared-currency').selectOption('EUR');
  assert.match(await total(),/EUR/);
  await page.locator('#calculator-mode').selectOption('customRange');
  await page.locator('#calculator-low').fill('900');
  assert.match(await page.locator('#calc-budget').innerText(),/maximum must be/);
  await page.locator('#calculator-high').fill('1100');
  assert.match(await total(),/EUR/);
  await page.locator('[data-group="market"][data-field="us"]').uncheck();
  assert.equal(await page.locator('.range-row').count(),6);
  await button(page,'calculator-plan').click();
  await button(page,'plan-next').click();
  assert.equal(await page.locator('#plan-nights').inputValue(),'8');
  await button(page,'language').click();
  assert.equal(await page.locator('#plan-nights').inputValue(),'8');
  await button(page,'plan-next').click();
  await button(page,'plan-next').click();
  await check(page.locator('#proposal'));
  assert.match(await page.locator('#proposal h2').innerText(),/示例行程方案/);
  assert.match(await page.locator('.budget-total').innerText(),/EUR/);
  await button(page,'plan-save').click();
  await page.reload();
  await check(page.locator('#proposal'));
  assert.equal(await page.locator('html').getAttribute('lang'),'zh-CN');
  await page.evaluate(() => { window.print=() => { window.__printed=true; }; });
  await button(page,'print').click();
  assert.equal(await page.evaluate(()=>window.__printed),true);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.header').isVisible(),false);
  if (engine === 'chrome' && artifacts) await page.pdf({path:artifacts+'/proposal.pdf',format:'A4'});
  await page.emulateMedia({media:'screen'});
  const downloadPromise=page.waitForEvent('download');
  await button(page,'download-proposal').click();
  assert.equal((await downloadPromise).suggestedFilename(),'careatlas-journey-proposal.txt');
  await button(page,'plan-reset').click();
  await button(page,'reset-confirm').click();
  await button(page,'plan-next').click();
  assert.match(await page.locator('#plan-message').innerText(),/请选择服务/);

  await button(page,'language').click();
  await route(page,'demo');
  await button(page,'demo-start','consultation').click();
  await check(page.locator('#selected-city'));
  assert.match(await page.locator('#selected-city').innerText(),/Chengdu/);
  await button(page,'demo-toggle').click();
  await button(page,'demo-toggle').click();
  await button(page,'demo-next').click();
  await check(page.locator('#hospital-results'));
  await button(page,'demo-back').click();
  await check(page.locator('#destination-results'));
  for (let i=0;i<4;i++) await button(page,'demo-next').click();
  await check(page.locator('#proposal'));
  assert.match(await page.locator('#proposal').innerText(),/Chengdu/);
  await button(page,'demo-next').click();
  assert.equal(await page.locator('.tour-dock').count(),0);
  await page.locator('.concierge-toggle').click();
  await page.locator('#chat-input').fill('Show me a sample journey');
  await page.locator('#chat-form button').click();
  await button(page,'sample').click();
  await check(page.locator('#proposal'));
  assert.match(await page.locator('#proposal').innerText(),/Shanghai/);

  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  await context.close();
  console.log(engine + ': full workflow passed with third-party requests blocked');
}

async function fallbackAndResponsive(browser, engine) {
  const {context,page,errors,external}=await portableContext(browser,{viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await context.route('**/data/china-provinces.json',route=>route.abort());
  await route(page,'destinations');
  await page.getByText('The map is unavailable.',{exact:false}).waitFor();
  await button(page,'language').click();
  await page.getByText('地图暂不可用。',{exact:false}).waitFor();
  await page.locator('.directory-card [data-value="chengdu"][data-action="city-select"]').tap();
  assert.equal(await page.locator('#selected-city').innerText(),'成都');
  await button(page,'language').click();
  if (artifacts && engine === 'chrome') await page.screenshot({path:artifacts+'/fallback.png',fullPage:true});
  await context.unroute('**/data/china-provinces.json');
  await page.reload();
  await check(page.locator('#map-canvas[data-ready="true"]'));
  await page.locator('.map-marker[data-value="chengdu"]').tap();
  assert.equal(await page.locator('#selected-city').innerText(),'Chengdu');
  await page.locator('.menu-button').tap();
  await check(page.locator('.nav.open'));
  await page.locator('.nav a[href="#demo"]').tap();
  await button(page,'demo-start','dental').tap();
  for (let i=0;i<4;i++) await button(page,'demo-next').tap();
  await check(page.locator('#proposal'));
  await button(page,'demo-exit').tap();

  for (const width of [320,375,390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:width <= 390 ? 844 : 1080});
    for (const name of routes) {
      await route(page,name);
      const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      assert.ok(over <= 1,`${engine} ${width}px ${name}: ${over}px overflow`);
    }
  }
  await page.setViewportSize({width:844,height:390});
  await route(page,'destinations');
  await check(page.locator('#map-canvas[data-ready="true"]'));
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  await context.close();
  console.log(engine + ': map fallback, touch workflow, landscape and seven responsive widths passed');
}

await ready().catch(error=>{server?.kill();throw error;});
try {
  if (artifacts) await mkdir(artifacts,{recursive:true});
  for (const engine of (process.env.CAREATLAS_ENGINES || 'chrome').split(',')) {
    const browser=await (engine === 'webkit' ? webkit.launch() : chromium.launch({channel:engine === 'edge' ? 'msedge' : 'chrome'}));
    try {
      await fullWorkflow(browser,engine);
      await fallbackAndResponsive(browser,engine);
    } finally { await browser.close(); }
  }
} finally { server?.kill(); }
