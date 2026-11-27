import {byCity, byHospital, byService} from '../data/directory.js';
import {scenarios, tourSteps} from '../data/scenarios.js';
import {costRanges} from '../data/pricing.js';
import {blankPlan, cleanPlan, costModel, initialFilters, normalize} from './model.js';
import {action, el, getRoute, icon, routes, state, storage, t} from './ui.js';
import {activeCities, cityFocus, destinationPage, destinationResults, getDialog, hospitalPage, hospitalResults, mapMarkers, methodology} from './explorer.js';
import {budget, costPage, marketChart, planLive, plannerPage, proposalText} from './budget.js';
import {classify, concierge, dashboard, demoPage, footer, nav, overviewPage, servicesPage, tourControls} from './pages.js';
import {createMap} from './map.js';

const main = el('content');
const dialog = el('details');
const pages = {
  overview:overviewPage, destinations:destinationPage, services:servicesPage,
  hospitals:hospitalPage, costs:costPage, planner:plannerPage, demo:demoPage
};
let map;
let statusTimer;
let dialogTrigger;

function announce(key) {
  clearTimeout(statusTimer);
  el('announcement').textContent = '';
  statusTimer = setTimeout(() => { el('announcement').textContent = t(key); }, 40);
}

function restoreFocus(before, root = document) {
  if (!before || before === document.body || before.isConnected) return;
  const {action:command,value,group,field} = before.dataset;
  let replacement = before.id ? el(before.id) : null;
  if (!replacement && command) replacement = [...root.querySelectorAll('[data-action]')].find(node => node.dataset.action === command && node.dataset.value === value && !node.hidden);
  if (!replacement && group) replacement = [...root.querySelectorAll('[data-group]')].find(node => node.dataset.group === group && node.dataset.field === field);
  replacement?.focus({preventScroll:true});
}

function renderChrome() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelector('meta[name="description"]').content = t('heroCopy');
  document.title = (state.route === 'overview' ? '' : t(state.route) + ' · ') + 'CareAtlas International';
  el('skip').textContent = t('skip');
  el('header').innerHTML = nav();
  el('footer').innerHTML = footer();
  renderDocks();
}

function renderDocks() {
  const focused = document.activeElement;
  el('demo-controls').innerHTML = tourControls();
  el('concierge').innerHTML = concierge();
  document.body.classList.toggle('tour-running', Boolean(state.demo && !state.demo.completed));
  restoreFocus(focused);
}

function updateDestinations({auto = false, focus = false}={}) {
  const focused = document.activeElement;
  const cities = activeCities();
  if (auto && !cities.some(city => city.id === state.destination)) state.destination = cities[0]?.id || state.destination;
  const city = cities.find(city => city.id === state.destination);
  const hospitalListOpen = el('city-focus').querySelector('details')?.open;
  el('map-markers').innerHTML = mapMarkers(cities);
  el('city-focus').innerHTML = cityFocus(city);
  if (hospitalListOpen && city) el('city-focus').querySelector('details').open = true;
  el('destination-results').innerHTML = destinationResults(cities);
  map?.update();
  if (auto || focus) map?.revealSelected();
  if (focus && el('selected-city')) {
    el('selected-city').tabIndex = -1;
    el('selected-city').focus();
  } else restoreFocus(focused);
}

function updateHospitals() {
  const focused = document.activeElement;
  el('hospital-results').innerHTML = hospitalResults();
  restoreFocus(focused);
}

function renderPage({keepMap = false, focusId = null} = {}) {
  const before = document.activeElement;
  const methodOpen = el('methodology')?.open;
  const methodSourcesOpen = el('methodology')?.querySelector('details')?.open;
  const oldAdvanced = el('advanced-filters')?.open;
  const oldMap = keepMap && state.route === 'destinations' && el('map-canvas');
  const oldMarkers = oldMap && el('map-markers');
  const oldStatus = oldMap && el('map-status');
  const oldTools = oldMap && el('map-tools');
  const mapParts = oldMap ? [oldMap,oldMarkers,oldStatus,oldTools] : [];
  if (!oldMap) { map?.dispose(); map = null; }
  main.innerHTML = pages[state.route]() + `<div class="wrap methodology-wrap">${methodology()}</div>`;
  main.dataset.route = state.route;
  el('methodology').open = Boolean(methodOpen);
  el('methodology').querySelector('details').open = Boolean(methodSourcesOpen);

  if (state.route === 'destinations') {
    if (oldAdvanced) el('advanced-filters').open = true;
    if (oldMap) {
      for (const node of mapParts) {
        const fresh = el(node.id);
        if (node === oldStatus) node.textContent = t(node.dataset.failed ? 'mapFail' : 'mapLoading');
        if (node === oldTools) {
          const oldButtons = [...node.querySelectorAll('button')];
          fresh.querySelectorAll('button').forEach((button,index) => { button.disabled = oldButtons[index].disabled; });
          node.innerHTML = fresh.innerHTML;
        }
        fresh.replaceWith(node);
      }
      if (oldStatus.dataset.failed) oldMap.parentElement.dataset.failed = 'true';
    }
    updateDestinations();
    if (!map) map = createMap({
      element:el('map-canvas'),layer:el('map-markers'),status:el('map-status'),controls:el('map-tools'),t,
      getState:() => ({cities:activeCities(),selected:state.destination,lang:state.lang,view:state.mapView,setView:view => { state.mapView=view; }}),
      onSelect:selectCity
    });
  }
  if (state.route === 'hospitals') updateHospitals();
  if (focusId) el(focusId)?.focus({preventScroll:true});
  else restoreFocus(before);
}

function renderAll(options) {
  const before = document.activeElement;
  renderChrome();
  renderPage(options);
  if (state.dialog) renderDialog();
  restoreFocus(before);
}

function go(route) {
  if (!routes.includes(route)) return;
  if (location.hash !== '#' + route) history.pushState(null,'','#' + route);
  state.route = route;
  state.menu = false;
  renderAll({focusId:'page-title'});
  window.scrollTo(0,0);
}

function selectCity(id, focus = false) {
  state.destination = id;
  updateDestinations({focus});
}

function openDialog(type,value,trigger) {
  state.dialog = {type,value};
  dialogTrigger = trigger;
  renderDialog();
  if (!dialog.open) dialog.showModal();
  el('dialog-title').focus();
}

function renderDialog() {
  const [title, body] = state.dialog.type === 'plan-reset'
    ? [t('resetPlan'), `<p>${t('resetConfirm')}</p><div class="actions">${action('close-dialog','back')}${action('reset-confirm','resetPlan',{kind:'primary'})}</div>`]
    : getDialog(state.dialog);
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title" tabindex="-1">${title}</h2><button class="icon-button" data-action="close-dialog" type="button" aria-label="${t('close')}">${icon('x')}</button></div><div class="dialog-body">${body}</div>`;
}

function toggleShortlist(list,id,error) {
  if (list.delete(id)) return;
  if (list.size < 3) list.add(id);
  else announce(error);
}

function seed(scenario) {
  const {city,service,hospital,nights,companions,interpretation,currency,shortlist} = scenario;
  Object.assign(state, {
    currency, plan:cleanPlan({...blankPlan(),city,service,hospital,nights,companions,interpretation}),
    calculator:cleanPlan({...blankPlan(),city,service,nights,companions,interpretation}),
    destination:city, filters:initialFilters(), hospitalFilters:{query:'',city:'',specialty:'',international:''},
    hospitalCompare:new Set(shortlist), cityCompare:new Set(scenario.cities || []),
    mapView:null, planMessage:'', budgetFocus:null
  });
}

function tourMove(index) {
  state.demo.index = index;
  const {route,stage} = tourSteps[index];
  if (stage !== undefined) {
    if (!state.plan.service || !state.plan.city || !costModel(state.plan)) {
      const scenario = state.demo.scenario;
      state.plan = cleanPlan({...blankPlan(),...scenario});
    }
    state.plan.stage = stage;
  }
  go(route);
}

function startDemo(id) {
  const scenario = scenarios.find(item => item.id === id);
  seed(scenario);
  state.demo = {index:0,scenario,guided:true,completed:false};
  tourMove(0);
}

function switchPlanStage(stage) {
  state.plan.stage = stage;
  state.planMessage = '';
  renderPage({focusId:'planner-body'});
  el('planner-body').scrollIntoView({block:'nearest'});
}

function validateStage() {
  const p = state.plan;
  if (p.stage === 0 && !p.service) return 'pickService';
  if (p.stage === 1 && !p.city) return 'pickCity';
  if (p.stage >= 3 && !costModel(p)) return 'invalidRange';
  return '';
}

function planMessage(key) {
  state.planMessage = key;
  el('plan-message').textContent = t(key);
}

function budgetUpdate() {
  if (state.route === 'costs') {
    const before = document.activeElement;
    el('calc-budget').innerHTML = budget(state.calculator);
    restoreFocus(before,el('calc-budget'));
  } else if (state.route === 'planner' && state.plan.stage === 3) {
    el('plan-live').innerHTML = planLive(state.plan);
  } else if (state.route === 'planner') renderPage();
}

function setNumber(field,input,settings,finished) {
  if (input.value === '' && !finished) return;
  const minimum = Number(input.min);
  const maximum = Number(input.max);
  const value = Math.min(maximum,Math.max(minimum,Math.trunc(Number(input.value) || 0)));
  if (!finished && input.value !== '' && !input.validity.valid) return;
  settings[field] = value;
  if (finished) input.value = value;
  if (field === 'nights') {
    const interpretation = el(input.dataset.group + '-interpretation');
    interpretation.max = value + 1;
    settings.interpretation = Math.min(settings.interpretation,value + 1);
    interpretation.value = settings.interpretation;
  }
  budgetUpdate();
}

const handlers = {
  language() {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    storage.write('language',state.lang);
    renderAll({keepMap:true});
  },
  menu() {
    state.menu = !state.menu;
    const menu = document.querySelector('.menu-button');
    el('header').innerHTML = nav();
    restoreFocus(menu,el('header'));
  },
  methodology() {
    const section = el('methodology');
    section.open = true;
    section.querySelector('summary').focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  },
  'close-dialog'() { dialog.close(); },
  'reset-destination'() { state.filters=initialFilters(); renderPage({keepMap:true}); },
  'reset-hospital'() { state.hospitalFilters={query:'',city:'',specialty:'',international:''}; renderPage(); },
  'map-zoom'(value) { map?.zoom(Number(value)); },
  'map-reset'() { map?.reset(); },
  'city-select'(id,trigger) { selectCity(id, !trigger.closest('.map-markers')); },
  'feature-city'(id) { state.destination=id; state.filters=initialFilters(); go('destinations'); },
  'city-book'(id) { if (!state.saved.delete(id)) state.saved.add(id); updateDestinations({auto:true}); },
  'city-compare'(id) { toggleShortlist(state.cityCompare,id,'cityCap'); updateDestinations(); },
  'hospital-compare'(id) { toggleShortlist(state.hospitalCompare,id,'hospitalCap'); updateHospitals(); },
  'city-detail'(id,trigger) { openDialog('city-detail',id,trigger); },
  'hospital-detail'(id,trigger) { openDialog('hospital-detail',id,trigger); },
  'show-city-compare'(_,trigger) { openDialog('show-city-compare','',trigger); },
  'show-hospital-compare'(_,trigger) { openDialog('show-hospital-compare','',trigger); },
  'city-plan'(id) {
    const specialty = state.filters.specialty || state.plan.service;
    state.plan = cleanPlan({...state.plan,city:id,service:specialty,stage:specialty ? 2 : 0});
    state.planMessage = '';
    go('planner');
  },
  'city-hospitals'(id) {
    state.hospitalFilters={query:'',city:id,specialty:state.filters.specialty,international:''};
    go('hospitals');
  },
  'service-cost'(id) {
    state.calculator.service=id;
    state.calculator.mode='defaultRange';
    [state.calculator.low,state.calculator.high]=costRanges[id][0];
    go('costs');
  },
  'service-hospitals'(id) {
    state.hospitalFilters={query:'',city:state.route === 'overview' ? state.overviewCity : '',specialty:id,international:''};
    go('hospitals');
  },
  'calculator-plan'() {
    if (!costModel(state.calculator)) return announce('invalidRange');
    state.plan=cleanPlan({...state.calculator,hospital:'',stage:2});
    state.planMessage='';
    go('planner');
  },
  'budget-focus'(key) { state.budgetFocus=state.budgetFocus === key ? null : key; budgetUpdate(); },
  'plan-stage'(value) { switchPlanStage(Number(value)); },
  'plan-back'() { if (state.plan.stage > 0) switchPlanStage(state.plan.stage-1); },
  'plan-next'() {
    const error = validateStage();
    if (error) planMessage(error);
    else switchPlanStage(state.plan.stage+1);
  },
  'plan-save'() { planMessage(storage.write('plan',{...state.plan,currency:state.currency}) ? 'saveSuccess' : 'storageError'); },
  'plan-reset'(_,trigger) { openDialog('plan-reset','',trigger); },
  'reset-confirm'() {
    dialog.close();
    state.plan=blankPlan();
    state.planMessage=storage.remove('plan') ? 'resetDone' : 'storageError';
    renderPage({focusId:'planner-body'});
  },
  print() { if (el('proposal')) window.print(); },
  'download-proposal'() {
    if (!el('proposal')) return;
    const url = URL.createObjectURL(new Blob([proposalText(state.plan)],{type:'text/plain;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'careatlas-journey-proposal.txt';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  },
  'demo-start'(id) { startDemo(id); },
  'demo-next'() {
    if (state.demo.index === tourSteps.length-1) {
      state.demo.completed = true;
      renderDocks();
      renderPage({focusId:'planner-body'});
      announce('demoEnd');
    } else tourMove(state.demo.index+1);
  },
  'demo-back'() { if (state.demo.index > 0) tourMove(state.demo.index-1); },
  'demo-toggle'() {
    state.demo.guided=!state.demo.guided;
    if (state.demo.guided) tourMove(state.demo.index);
    else renderDocks();
  },
  'demo-restart'() { startDemo(state.demo.scenario.id); },
  'demo-exit'() { state.demo=null; go('demo'); },
  concierge() {
    state.conciergeOpen=!state.conciergeOpen;
    renderDocks();
    if (state.conciergeOpen) el('chat-title').focus();
    else document.querySelector('.concierge-toggle').focus();
  },
  'chat-prompt'(id) { state.conciergeIntent=id; renderDocks(); el('chat-title').focus(); },
  'chat-route'(route) {
    const shouldScroll = state.conciergeIntent === 'support';
    state.conciergeOpen=false;
    go(route);
    if (shouldScroll) el('calc-budget')?.scrollIntoView({block:'start'});
  },
  sample() {
    const {city,service,hospital,nights,companions,interpretation} = scenarios[0];
    state.plan=cleanPlan({...blankPlan(),city,service,hospital,nights,companions,interpretation,stage:5});
    state.planMessage='';
    state.conciergeOpen=false;
    go('planner');
  }
};

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button && !button.disabled) {
    handlers[button.dataset.action]?.(button.dataset.value,button);
    return;
  }
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const target = anchor.getAttribute('href').slice(1);
  if (target === 'content') { event.preventDefault(); main.focus(); }
  if (routes.includes(target)) {
    event.preventDefault();
    if (state.demo?.guided && !state.demo.completed && state.route !== target) state.demo.guided=false;
    go(target);
  }
});

dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  state.dialog=null;
  if (dialogTrigger?.isConnected) dialogTrigger.focus();
  else restoreFocus(dialogTrigger);
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'chat-form') return;
  event.preventDefault();
  state.conciergeIntent=classify(el('chat-input').value);
  renderDocks();
  el('chat-title').focus();
});

function formUpdate(event, finished) {
  const input=event.target;
  const {group,field}=input.dataset;
  if (!group) return;
  const value=input.type === 'checkbox' ? input.checked : input.value;
  if (input.type === 'number') {
    setNumber(field,input,group === 'plan' ? state.plan : state.calculator,finished);
    return;
  }
  if (input.type === 'search') {
    if (finished) return;
    const filters = group === 'destination' ? state.filters : state.hospitalFilters;
    filters.query=value;
    if (group === 'destination') {
      const exact = activeCities().find(city => Object.values(city.name).some(name => normalize(name) === normalize(value)));
      if (exact) state.destination = exact.id;
      updateDestinations({auto:true});
    } else updateHospitals();
    return;
  }
  if (!finished) return;
  if (group === 'destination') { state.filters[field]=value; updateDestinations({auto:true}); }
  if (group === 'hospital') { state.hospitalFilters[field]=value; updateHospitals(); }
  if (group === 'market') {
    if (value) state.markets.add(field); else state.markets.delete(field);
    el('market-chart').innerHTML=marketChart(state.calculator.service);
  }
  if (group === 'shared') { state.currency=value; renderPage(); }
  if (group === 'overview' && field === 'service') {
    state.previewService=value;
    el('overview-chart').innerHTML=marketChart(value,new Set(['china','us','germany']));
  }
  if (group === 'overview' && field === 'city') {
    state.overviewCity=value;
    el('overview-dashboard').innerHTML=dashboard();
    el('overview-city').focus({preventScroll:true});
  }
  if (group === 'calculator' || group === 'plan') {
    const settings=group === 'plan' ? state.plan : state.calculator;
    if (field === 'city' && settings.city !== value) settings.hospital='';
    settings[field]=value;
    if (field === 'service' && byService[value] && settings.mode === 'defaultRange') [settings.low,settings.high]=costRanges[value][0];
    if (['service','city','mode'].includes(field)) renderPage();
    else budgetUpdate();
  }
}

document.addEventListener('input', event => formUpdate(event,false));
document.addEventListener('change', event => formUpdate(event,true));
window.addEventListener('hashchange', () => {
  const route=getRoute();
  if (state.route === route) return;
  if (state.demo?.guided && !state.demo.completed) state.demo.guided=false;
  go(route);
});

const savedCurrency=storage.read('plan')?.currency;
if (['USD','EUR','CNY'].includes(savedCurrency)) state.currency=savedCurrency;
renderAll();
