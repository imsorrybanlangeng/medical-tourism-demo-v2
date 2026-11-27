import {destinations, hospitals, services, byService, hospitalsAt} from '../data/directory.js';
import {currencies} from '../data/pricing.js';
import {scenarios, tourSteps} from '../data/scenarios.js';
import {marketChart} from './budget.js';
import {action, all, cityOptions, el, esc, heading, icon, link, local, pill, routes, select, serviceOptions, state, t} from './ui.js';

const brand = () => `<a class="brand" href="#overview"><img src="./assets/mark.svg" width="38" height="38" alt=""><span>CareAtlas<small>INTERNATIONAL</small></span></a>`;

export function nav() {
  const nextLanguage = state.lang === 'en' ? '简体中文' : 'EN';
  return `<div class="nav-wrap">${brand()}<nav id="primary-nav" class="nav ${state.menu ? 'open' : ''}" aria-label="${t('primaryNavigation')}">
    ${routes.map(route => `<a href="#${route}" ${route === state.route ? 'aria-current="page"' : ''}>${t(route)}</a>`).join('')}</nav>
    <div class="nav-tools"><button class="language" type="button" data-action="language" title="${t('language')}">${icon('globe')}<span lang="${state.lang === 'en' ? 'zh-CN' : 'en'}">${nextLanguage}</span><span class="sr-only"> · ${t('language')}</span></button>
      <button class="icon-button menu-button" type="button" data-action="menu" aria-controls="primary-nav" aria-expanded="${state.menu}" aria-label="${t('menu')}">${icon(state.menu ? 'x' : 'menu')}</button></div></div>`;
}

export function footer() {
  return `<div class="wrap footer-inner"><div>${brand()}<p>${t('homeFooter')}</p></div>
    <div><p>${t('directoryNote')}</p><button type="button" class="text-link" data-action="methodology">${t('methodology')}</button></div></div>`;
}

const featureCards = [
  ['shanghai','shanghaiFeature','shanghaiFeatureCopy','plane'],
  ['beijing','beijingFeature','beijingFeatureCopy','hospital'],
  ['chengdu','chengduFeature','chengduFeatureCopy','train']
];

function stats() {
  const values = [[destinations.length,'coverage','pin'],[hospitals.length,'listed','hospital'],[services.length,'categories','pulse'],[currencies.length,'currencies','coin']];
  return `<div class="stats wrap">${values.map(([amount,label,glyph], index) => `<a href="#${['destinations','hospitals','services','costs'][index]}" class="stat">
    <span class="icon-tile">${icon(glyph)}</span><div><strong>${String(amount).padStart(2,'0')}</strong><span>${t(label)}</span></div></a>`).join('')}</div>`;
}

export function dashboard() {
  const directory = state.overviewCity ? hospitalsAt(state.overviewCity) : hospitals;
  const entries = services.map(service => [service, directory.filter(h => h.services.includes(service.id)).length]);
  const max = Math.max(...entries.map(([,count]) => count),1);
  return `<section class="wrap content-section dashboard" aria-labelledby="dash-title"><div class="section-head"><div>
      <h2 id="dash-title">${t('overviewData')}</h2><p>${t('dashboardNote')}</p></div>${select('overview','city','filterRegion',all(cityOptions(destinations)),state.overviewCity)}</div>
      <div class="surface padded"><h3>${t('distribution')}</h3><ul class="count-bars">${entries.map(([service,count]) => `<li>
        <button type="button" class="text-link" data-action="service-hospitals" data-value="${service.id}">${local(service.name)}</button>
        <div aria-hidden="true" class="range-track"><span style="width:${count/max*100}%"></span></div><strong>${count}</strong></li>`).join('')}</ul></div>
    </section>`;
}

export function overviewPage() {
  return `<section class="hero" aria-labelledby="page-title">
    <div class="hero-image"></div><div class="hero-shade"></div>
    <div class="wrap hero-inner"><div class="hero-content"><div class="hero-eyebrow">${t('heroKicker')}</div>
      <h1 id="page-title" tabindex="-1">${t('heroTitle').replace('\n','<br>')}</h1><p>${t('heroCopy')}</p>
      <div class="actions">${link('destinations','explore','primary','compass')}${link('demo','guided','inverse','play')}</div></div>
      <div class="hero-caption">${icon('pin')} ${t('heroPhoto')}</div>
    </div>
  </section>${stats()}
  <section class="wrap content-section">
    <div class="section-head"><div><div class="eyebrow">${t('destinations')}</div><h2>${t('discover')}</h2><p>${t('discoverCopy')}</p></div>${link('destinations','allDestinations')}</div>
    <div class="card-grid">${featureCards.map(([id,title,copy,glyph]) => `<article class="surface feature-card">
      <div class="feature-top ${id}"><span class="icon-tile">${icon(glyph)}</span><span class="feature-region">${t(title)}</span></div>
      <div class="feature-content"><h3>${local(destinations.find(city => city.id === id).name)}</h3><p>${t(copy)}</p>
      ${action('feature-city','inspect',{value:id,kind:'text'})}</div></article>`).join('')}</div>
  </section>
  <section class="band"><div class="wrap content-section"><div class="section-head"><div>
    <div class="eyebrow">${t('services')}</div><h2>${t('serviceHeading')}</h2><p>${t('serviceCopy')}</p></div>${link('services','allServices')}</div>
    <div class="service-tiles">${services.map(service => `<button class="service-tile" data-action="service-cost" data-value="${service.id}" type="button"><span class="icon-tile">${icon(service.icon)}</span>${local(service.name)}</button>`).join('')}</div>
  </div></section>
  <section class="wrap content-section overview-split"><div><div class="eyebrow">${t('costs')}</div><h2>${t('pricePreview')}</h2><p>${t('priceCopy')}</p>${link('costs','openCosts','primary')}</div>
    <div class="surface padded"><div class="section-head"><div>${pill('illustrative','sand')}</div>${select('overview','service','service',serviceOptions(services),state.previewService)}</div>
    <div id="overview-chart">${marketChart(state.previewService,new Set(['china','us','germany']))}</div></div>
  </section>
  <div id="overview-dashboard">${dashboard()}</div>
  <section class="band journey-band"><div class="wrap content-section overview-split">
    <div><div class="eyebrow">${t('planner')}</div><h2>${t('workflow')}</h2><p>${t('workflowCopy')}</p>${link('planner','openPlanner','primary')}</div>
    <ol class="workflow">${['workflowOne','workflowTwo','workflowThree'].map((key,index) => `<li><span class="icon-tile">${icon(['compass','coin','calendar'][index])}</span>${t(key)}</li>`).join('')}</ol>
  </div></section>`;
}

export function servicesPage() {
  return heading('services','serviceCopyPage') + `<section class="wrap page-content"><div class="card-grid">${services.map(service => `<article class="surface directory-card">
    <span class="icon-tile">${icon(service.icon)}</span><h2>${local(service.name)}</h2><p>${local(service.scope)}</p>
    <div class="actions">${action('service-cost','seeCosts',{value:service.id})}${action('service-hospitals','seeHospitals',{value:service.id,kind:'quiet'})}</div></article>`).join('')}</div></section>`;
}

export function demoPage() {
  return heading('demo','demoCopy') + `<section class="wrap page-content"><div class="demo-grid">${scenarios.map(scenario => `<article class="surface padded demo-card">
    <div class="card-top"><span class="icon-tile">${icon(byService[scenario.service].icon)}</span>${pill('fictional','sand')}</div>
    <h2>${local(scenario.title)}</h2><p>${local(scenario.description)}</p>
    <div class="actions">${action('demo-start','startDemo',{value:scenario.id,kind:'primary',glyph:'play'})}</div></article>`).join('')}</div>
    ${state.demo?.completed ? `<div class="surface padded mt"><p>${t('demoEnd')}</p>${link('planner','openPlanner')}</div>` : ''}</section>`;
}

export function tourControls() {
  if (!state.demo || state.demo.completed) return '';
  const {index,guided,scenario} = state.demo;
  const description = tourSteps[index];
  return `<section class="tour-dock" aria-label="${t('demo')}"><div><div class="eyebrow">${t('step',{current:index+1,total:tourSteps.length})} · ${t('fictional')}</div>
    <strong>${local(scenario.title)}</strong>${guided ? `<p>${t(description.copy)}</p>` : ''}</div>
    <div class="actions">
      ${guided ? action('demo-back','back',{extra:index === 0 ? 'disabled' : ''}) : ''}
      ${guided ? action('demo-next',index === tourSteps.length-1 ? 'finishDemo' : 'next',{kind:'primary'}) : ''}
      ${action('demo-toggle',guided ? 'freeDemo' : 'resumeDemo',{kind:'quiet'})}
      ${action('demo-restart','restartDemo',{kind:'quiet'})}${action('demo-exit','exitDemo',{kind:'quiet'})}
    </div></section>`;
}

const intents = {
  dest:['promptDest','conciergeDest','destinations','explore'],
  cost:['promptCost','conciergeCost','costs','openCosts'],
  hospital:['promptHosp','conciergeHosp','hospitals','hospitals'],
  planner:['promptPlan','conciergePlan','planner','openPlanner'],
  sample:['promptSample','conciergeSample',null,'useSample'],
  support:['promptSupport','conciergeSupport','costs','calculator'],
  fallback:[null,'conciergeFallback'],
  nonclinical:[null,'conciergeNonclinical']
};

export function classify(text) {
  const value = text.toLowerCase();
  if (/symptom|diagnos|prescrib|emergency|dosage|treat my|疼痛|症状|诊断|处方|急救|剂量/u.test(value)) return 'nonclinical';
  if (/sample|proposal|itinerary|示例|生成|方案/u.test(value)) return 'sample';
  if (/interpret|transport|transfer|口译|翻译|交通|接送/u.test(value)) return 'support';
  if (/budget|price|cost|费用|预算|价格/u.test(value)) return 'cost';
  if (/hospital|clinic|医院|诊所/u.test(value)) return 'hospital';
  if (/city|cities|map|destination|城市|地图|目的地/u.test(value)) return 'dest';
  if (/plan|process|journey|规划|行程|流程/u.test(value)) return 'planner';
  if (/more|continue|继续|更多/u.test(value)) return state.conciergeIntent || 'fallback';
  return 'fallback';
}

export function concierge() {
  const current = intents[state.conciergeIntent];
  return `<div class="concierge-float">
    ${state.conciergeOpen ? `<section class="chat-panel" aria-labelledby="chat-title">
      <header><div><span class="eyebrow">CareAtlas International</span><h2 id="chat-title" tabindex="-1">${t('concierge')}</h2></div>
        <button class="icon-button" type="button" data-action="concierge" aria-label="${t('close')}">${icon('x')}</button></header>
      <div class="chat-body"><p>${t('conciergeIntro')}</p>
      ${current ? `<div class="chat-response" role="status">${current[0] ? `<strong>${t(current[0])}</strong>` : ''}<p>${t(current[1])}</p>
        ${current[2] ? `<button class="button primary" type="button" data-action="chat-route" data-value="${current[2]}">${t(current[3])}</button>` : state.conciergeIntent === 'sample' ? action('sample','useSample',{kind:'primary'}) : ''}</div>` : ''}
      <div class="chat-prompts">${Object.entries(intents).filter(([id,row]) => row[0] && id !== state.conciergeIntent).map(([id,row]) => action('chat-prompt',row[0],{value:id,kind:'quiet'})).join('')}</div>
      <form id="chat-form" class="chat-form"><label class="sr-only" for="chat-input">${t('promptInput')}</label><input id="chat-input" maxlength="120" autocomplete="off" placeholder="${t('promptInput')}" required><button type="submit" class="button primary">${t('ask')}</button></form></div>
    </section>` : ''}
    <button class="button concierge-toggle" type="button" data-action="concierge" aria-expanded="${state.conciergeOpen}">${icon('chat')}<span>${t('concierge')}</span></button>
  </div>`;
}
