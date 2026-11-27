import {destinations, services, byService, byHospital, hospitalsAt} from '../data/directory.js';
import {costRanges, markets, currencies} from '../data/pricing.js';
import {costModel, midpoint} from './model.js';
import {action, cityName, cityOptions, heading, local, numberField, pill, range, select, serviceName, serviceOptions, state, t, icon} from './ui.js';

const keys = values => values.map(value => [value,t(value)]);
const currencyField = () => select('shared','currency','currency',currencies.map(c => [c,c]),state.currency);
const serviceField = (group, selected, placeholder = false) => select(group,'service','service',[
  ...(placeholder ? [['',t('noSelection')]] : []), ...serviceOptions(services)
],selected);
const cityField = (group, selected, placeholder = false) => select(group,'city','city',[
  ...(placeholder ? [['',t('noSelection')]] : []), ...cityOptions(destinations)
],selected);

export function marketChart(service, marketSet = state.markets) {
  const rows = markets.map((market, index) => [market,costRanges[service][index]]).filter(([market]) => marketSet.has(market));
  const max = Math.max(...rows.map(([,values]) => values[1]),1);
  return `<ol class="range-chart">${rows.map(([market, values]) => `<li class="range-row ${market === 'china' ? 'domestic' : ''}">
    <span class="range-market">${t(market)}</span><div class="range-track" aria-hidden="true"><span style="left:${values[0]/max*100}%;width:${(values[1]-values[0])/max*100}%"></span></div>
    <strong>${range(values)}</strong></li>`).join('')}</ol>`;
}

export function controls(group, data) {
  return `<div class="field-grid budget-form">
    ${numberField(group,'nights','nights',data.nights,1,60)}
    ${numberField(group,'companions','companions',data.companions,0,5)}
    ${select(group,'lodging','lodgingTier',keys(['essential','comfort','premium']),data.lodging)}
    ${select(group,'transport','localTransport',keys(['transit','taxi','privateCar']),data.transport)}
    ${numberField(group,'interpretation','interpretation',data.interpretation,0,data.nights+1)}
    <label class="check-field coord"><input type="checkbox" data-group="${group}" data-field="coordination" id="${group}-coordination" ${data.coordination ? 'checked' : ''}>${t('conciergeService')}</label>
  </div><div class="field-grid mt-small">
    ${select(group,'mode','costMode',keys(['defaultRange','customRange']),data.mode)}
    <div class="range-inputs" ${data.mode !== 'customRange' ? 'hidden' : ''}>
      ${numberField(group,'low','medicalLow',data.low,0,1000000)}
      ${numberField(group,'high','medicalHigh',data.high,0,1000000)}
    </div>
  </div>`;
}

export function budget(data, {compact = false, interactive = true}={}) {
  const model = costModel(data);
  if (!model) {
    const message = data.city && data.service ? 'invalidRange' : data.city ? 'pickService' : 'pickCity';
    return `<div class="budget-result" role="status"><h3>${t('totalBudget')}</h3><p class="note">${t(message)}</p></div>`;
  }
  const colors = ['#217865','#89ad9e','#ba8650','#5e8295'];
  const rows = Object.entries(model.parts).map(([key,values],index) => {
    const percent = midpoint(values) / midpoint(model.total) * 100;
    return {key,values,percent,color:colors[index]};
  });
  const currentFocus = interactive ? state.budgetFocus : null;
  return `<div class="budget-result ${compact ? 'compact' : ''}">
    <div class="eyebrow">${t('totalBudget')}</div><p class="budget-total" role="status" aria-live="polite">${range(model.total)}</p>
    <p class="budget-trip">${cityName(data.city)} · ${t('stayNights',{count:data.nights})} · ${t('party',{count:model.travelers})}</p>
    <div class="stack" aria-hidden="true">${rows.map(row => `<span style="--part:${row.percent}%;--shade:${row.color}" class="${currentFocus && currentFocus !== row.key ? 'dim' : ''}"></span>`).join('')}</div>
    <ul class="cost-legend" aria-label="${t('breakdown')}">${rows.map(row => {
      const label = `<span class="swatch" style="--shade:${row.color}"></span><span>${t(row.key)}</span>`;
      return `<li>${interactive ? `<button type="button" class="legend-button" data-action="budget-focus" data-value="${row.key}" aria-pressed="${currentFocus === row.key}">${label}</button>` : `<span class="legend-name">${label}</span>`}
        <strong>${range(row.values)}</strong><small>${new Intl.NumberFormat(state.lang === 'zh' ? 'zh-CN' : 'en-US',{style:'percent',maximumFractionDigits:1}).format(row.percent/100)}</small></li>`;
    }).join('')}</ul><p class="note">${t('budgetNote')}</p>
  </div>`;
}

export function costPage() {
  const c = state.calculator;
  return heading('costs','costCopy') + `<div class="wrap page-content">
    <section class="surface padded"><div class="section-head"><div><h2>${t('marketComparison')}</h2><p>${t('rangesNote')}</p></div>${pill('illustrative','sand')}</div>
      <div class="field-grid slim">${serviceField('calculator',c.service)}${currencyField()}</div>
      <p class="service-scope"><strong>${t('scope')}.</strong> ${local(byService[c.service].scope)}</p>
      ${c.service === 'imaging' ? `<p class="note">${t('imagingContext')}</p>` : ''}
      <fieldset class="market-filters"><legend>${t('excludeMarket')}</legend>${markets.map(market => `<label class="check-field"><input type="checkbox" data-group="market" data-field="${market}" ${state.markets.has(market) ? 'checked' : ''} ${market === 'china' ? 'disabled' : ''}>${t(market)}</label>`).join('')}</fieldset>
      <div id="market-chart">${marketChart(c.service)}</div>
      <p class="note">${t('fxNote')}</p>
    </section>
    <section class="calculator-grid mt"><div class="surface padded"><h2>${t('calculator')}</h2><div class="field-grid slim">${cityField('calculator',c.city)}</div>${controls('calculator',c)}</div>
      <div class="surface padded" id="calc-budget">${budget(c)}</div>
    </section>
    <div class="actions mt-small">${action('methodology','showMethodology',{kind:'quiet'})}${action('calculator-plan','openPlanner',{kind:'primary'})}</div>
  </div>`;
}

const stageNames = ['stepService','stepDestination','stepHospital','stepTravel','stepBudget','stepProposal'];
const itinerary = [
  ['arrive','arriveText'],['stayPlan','stayPlanText'],['appointment','appointmentText'],['interpreter','interpreterText'],['followup','followupText'],['departure','departureText']
];

export function proposalText(plan) {
  const model = costModel(plan);
  return [
    'CareAtlas International',t('proposal'),t('illustrative'),'',
    t('service') + ' · ' + serviceName(plan.service), t('city') + ' · ' + cityName(plan.city),
    t('stepHospital') + ' · ' + (plan.hospital ? local(byHospital[plan.hospital].name) : t('noSelection')),
    '', t('totalBudget') + ' · ' + range(model.total),
    ...Object.entries(model.parts).map(([name,values]) => t(name) + ' · ' + range(values)),
    '', t('proposalItinerary'),
    ...itinerary.map(([label,body],i) => (i + 1) + '. ' + t(label) + ' · ' + t(body)),
    '',t('budgetNote'),t('clinicalNote'),t('directoryNote')
  ].join('\n');
}

function proposal(plan) {
  const h = byHospital[plan.hospital];
  return `<article class="proposal" id="proposal">
    <div class="proposal-head"><div><div class="eyebrow">CareAtlas International</div><h2>${t('proposal')}</h2><p>${t('proposalSub')}</p></div>${pill('illustrative','sand')}</div>
    <dl class="proposal-meta"><div><dt>${t('service')}</dt><dd>${serviceName(plan.service)}</dd></div>
      <div><dt>${t('city')}</dt><dd>${cityName(plan.city)}</dd></div>
      <div><dt>${t('stepHospital')}</dt><dd>${h ? local(h.name) : t('noSelection')}</dd></div></dl>
    <div class="proposal-grid"><div><h3>${t('proposalItinerary')}</h3><ol class="itinerary">${itinerary.map(([label, text]) => `<li><strong>${t(label)}</strong><p>${t(text)}</p></li>`).join('')}</ol></div>
      <div id="proposal-budget">${budget(plan,{compact:true,interactive:false})}</div></div>
    <p class="note">${t('clinicalNote')} ${t('directoryNote')}</p>
  </article>`;
}

function plannerStage(plan) {
  switch(plan.stage) {
    case 0:
      return `<h2>${t('chooseService')}</h2>${serviceField('plan',plan.service,true)}${plan.service ? `<p class="note">${local(byService[plan.service].scope)}</p>` : ''}`;
    case 1:
      return `<h2>${t('chooseDestination')}</h2>${cityField('plan',plan.city,true)}${plan.city ? `<p class="note">${t('hospitalPreview')}: ${hospitalsAt(plan.city).length}</p>` : ''}`;
    case 2:
      return `<h2>${t('chooseHospital')}</h2><p>${t('pickOptional')}</p>${select('plan','hospital','stepHospital',[['',t('noSelection')],...hospitalsAt(plan.city).map(h => [h.id,local(h.name)])],plan.hospital)}`;
    case 3:
      return `<h2>${t('stepTravel')}</h2>${controls('plan',plan)}<div id="plan-live" class="live-preview" role="status">${planLive(plan)}</div>`;
    case 4:
      return `<h2>${t('stepBudget')}</h2><div class="field-grid slim">${currencyField()}</div>${budget(plan)}`;
    case 5: return proposal(plan);
    default: return '';
  }
}

export function planLive(plan) {
  const costs = costModel(plan);
  return costs ? `<span>${t('totalBudget')}</span><strong>${range(costs.total)}</strong>` : `<span>${t('invalidRange')}</span>`;
}

export function plannerPage() {
  const p = state.plan;
  return heading('planner','planCopy') + `<section class="wrap page-content planner">
    ${p.stage === 5 && state.demo?.completed ? `<div class="surface tour-complete" role="status">
      <strong>${t('demoEnd')}</strong><div class="actions">${action('demo-restart','restartDemo') }${action('demo-exit','exitDemo',{kind:'quiet'})}</div></div>` : ''}
    <div class="planner-top"><ol class="step-list" aria-label="${t('step',{current:p.stage+1,total:6})}">
      ${stageNames.map((key,index) => `<li class="${index === p.stage ? 'current' : index < p.stage ? 'done' : ''}">
        <button type="button" data-action="plan-stage" data-value="${index}" ${index === p.stage ? 'aria-current="step"' : ''}
          ${index > p.stage ? 'disabled' : ''}><span class="step-disc">${index < p.stage ? icon('check') : index + 1}</span><span>${t(key)}</span></button></li>`).join('')}</ol></div>
    <div class="surface padded planner-body" tabindex="-1" id="planner-body">${plannerStage(p)}</div>
    <div class="planner-bottom"><div class="actions">${action('plan-save','savePlan',{kind:'quiet'})}${action('plan-reset','resetPlan',{kind:'quiet',glyph:'reset'})}</div>
      <div class="actions">${action('plan-back','back',{extra:p.stage === 0 ? 'disabled' : ''})}
      ${p.stage === 5 ? action('download-proposal','downloadProposal') + action('print','print',{kind:'primary'}) : action('plan-next',p.stage === 4 ? 'generate' : 'next',{kind:'primary'})}</div></div>
    <p class="plan-message" role="status" id="plan-message">${state.planMessage ? t(state.planMessage) : ''}</p>
  </section>`;
}
