import {destinations, hospitals, services, byCity, byHospital, hospitalsAt} from '../data/directory.js';
import {costRanges} from '../data/pricing.js';
import {sources} from '../data/sources.js';
import {findDestinations, matches} from './model.js';
import {action, all, cityName, cityOptions, esc, external, heading, icon, local, pill, range, searchField, select, serviceName, serviceOptions, state, t, table, tags} from './ui.js';

const provinceOptions = () => [...new Map(destinations.map(city => [city.province, local(city.region)]))];
const hospitalOptions = () => hospitals.map(h => [h.id,local(h.name)]);
const intlOptions = () => all([['yes',t('yes')],['unknown',t('unknown')]]);
const hospitalServices = city => [...new Set(hospitalsAt(city).flatMap(h => h.services))];

export function destinationFilters() {
  const f = state.filters;
  return `<div class="filters surface"><div class="field-grid">
      ${searchField('destination','query','search',f.query,'searchHint','city-suggestions')}
      <datalist id="city-suggestions">${destinations.flatMap(city => [city.name.en,city.name.zh]).map(name => `<option value="${esc(name)}"></option>`).join('')}</datalist>
      ${select('destination','province','province',all(provinceOptions()),f.province)}
      ${select('destination','specialty','specialty',all(serviceOptions(services)),f.specialty)}
    </div><details id="advanced-filters" ${f.hospital || f.international || f.access || f.ceiling ? 'open' : ''}>
      <summary>${t('advancedFilters')}</summary><div class="field-grid mt-small">
        ${select('destination','hospital','hospitalFilter',all(hospitalOptions()),f.hospital)}
        ${select('destination','international','intlFilter',intlOptions(),f.international)}
        ${select('destination','access','transportFilter',all([['air',t('air')],['rail',t('rail')]]),f.access)}
        ${select('destination','ceiling','budgetFilter',all(['75','90','100','115'].map(price => [price,'USD ' + price])),f.ceiling)}
      </div>
    </details><div class="filter-actions"><label class="check-field"><input type="checkbox" data-group="destination" data-field="saved" id="destination-saved" ${f.saved ? 'checked' : ''}>${t('savedOnly')}</label>
      ${action('reset-destination','resetFilters',{kind:'quiet',glyph:'reset'})}</div></div>`;
}

const mapControl = (id, label, glyph, value = '') => `<button type="button" class="icon-button" disabled data-action="${id}" data-value="${value}" aria-label="${t(label)}" title="${t(label)}">${icon(glyph)}</button>`;

export function destinationPage() {
  return heading('destinations','copyDestination') + `<section class="wrap page-content">
    ${destinationFilters()}
    <div class="map-grid">
      <section class="surface map-frame" aria-labelledby="map-heading"><div class="map-header"><h2 id="map-heading">${t('mapTitle')}</h2><p class="note">${t('mapHelp')}</p></div>
        <div class="map-stage"><div id="map-canvas" class="map-canvas" aria-hidden="true"></div><div id="map-markers" class="map-markers"></div>
          <p id="map-status" role="status">${t('mapLoading')}</p>
          <div class="map-tools" id="map-tools">${mapControl('map-zoom','zoomIn','plus','1.25')}${mapControl('map-zoom','zoomOut','minus','0.8')}${mapControl('map-reset','mapReset','reset')}</div>
        </div>
        <p class="map-credits">${t('mapCredits')}</p>
      </section>
      <div id="city-focus" class="surface city-focus"></div>
    </div>
    <section id="destination-results" class="directory-results"></section>
  </section>`;
}

export function mapMarkers(cities) {
  return cities.map(city => `<button hidden class="map-marker ${city.id === state.destination ? 'active' : ''}" data-action="city-select" data-value="${city.id}" data-position="${city.label}" aria-pressed="${city.id === state.destination}"><span class="dot"></span><span class="marker-label">${local(city.name)}</span></button>`).join('');
}

export function cityFocus(city) {
  if (!city) return `<div class="empty">${t('emptyDest')}</div>`;
  const choices = hospitalServices(city.id);
  const service = choices.includes(state.filters.specialty) ? state.filters.specialty : choices[0];
  const directory = hospitalsAt(city.id);
  return `<div class="eyebrow">${local(city.region)}</div><h2 id="selected-city">${local(city.name)}</h2><p>${local(city.description)}</p>
    ${tags(choices)}<dl class="profile-list">
      <div><dt>${t('transport')}</dt><dd>${local(city.gateway)}</dd></div>
      <div><dt>${t('localTour')}</dt><dd>${local(city.localTravel)}</dd></div>
      <div><dt>${t('stay')}</dt><dd>${range(city.hotels)} ${pill('indicative','sand')}</dd></div>
      ${service ? `<div><dt>${t('planningPreview')} · ${serviceName(service)}</dt><dd>${range(costRanges[service][0])}</dd></div>` : ''}
    </dl><details class="city-details"><summary>${t('hospitalPreview')} (${directory.length})</summary>
      <ul>${directory.map(h => `<li>${action('hospital-detail','inspect',{value:h.id,kind:'text'})} · ${local(h.name)}</li>`).join('') || `<li>${t('noHospitalCity')}</li>`}</ul>
    </details><div class="actions">${action('city-plan','planCity',{value:city.id,kind:'primary'})}${action('city-hospitals','seeHospitals',{value:city.id})}${action('city-detail','sourceDetails',{value:city.id,kind:'quiet'})}</div>`;
}

export function destinationResults(cities) {
  return `<div class="section-head"><div><h2>${t('destinations')}</h2><p role="status">${t('resultCount',{count:cities.length})}</p></div>
    ${action('show-city-compare','cityCompare',{extra:state.cityCompare.size < 2 ? 'disabled' : ''})}</div>
    ${cities.length ? `<div class="card-grid">${cities.map(city => {
      const saved = state.saved.has(city.id);
      const compared = state.cityCompare.has(city.id);
      const active = state.destination === city.id;
      return `<article class="surface directory-card ${active ? 'active-card' : ''}"><div class="card-top"><span class="icon-tile">${icon('pin')}</span>
        ${action('city-book',saved ? 'unbook' : 'book',{value:city.id,kind:'text',glyph:'bookmark',extra:`aria-pressed="${saved}"`})}</div>
        <div class="eyebrow">${local(city.region)}</div><h3>${local(city.name)}</h3><p>${local(city.gateway)}</p><div class="meta">${hospitalsAt(city.id).length} ${t('listed')}</div>
        <div class="actions">${action('city-select',active ? 'selected' : 'selectCity',{value:city.id,kind:active ? 'soft' : 'secondary',extra:`aria-pressed="${active}"`})}${action('city-compare',compared ? 'remove' : 'compare',{value:city.id,kind:'quiet',extra:`aria-pressed="${compared}"`})}</div></article>`;
    }).join('')}</div>` : `<p class="surface empty">${t('emptyDest')}</p>`}`;
}

export function activeCities() {
  return findDestinations(state.filters,state.saved);
}

export function hospitalPage() {
  const f = state.hospitalFilters;
  return heading('hospitals','hospitalCopy') + `<section class="wrap page-content">
    <div class="surface filters"><div class="field-grid">
      ${searchField('hospital','query','hospitalSearch',f.query)}
      ${select('hospital','city','city',all(cityOptions(destinations)),f.city)}
      ${select('hospital','specialty','specialty',all(serviceOptions(services)),f.specialty)}
      ${select('hospital','international','intlFilter',intlOptions(),f.international)}
    </div><div class="filter-actions">${action('reset-hospital','resetFilters',{kind:'quiet',glyph:'reset'})}</div></div>
    <section id="hospital-results" class="directory-results"></section>
  </section>`;
}

export function hospitalResults() {
  const f = state.hospitalFilters;
  const visible = hospitals.filter(h => matches(f.query,h.name,byCity[h.city].name)
    && (!f.city || h.city === f.city)
    && (!f.specialty || h.services.includes(f.specialty))
    && (!f.international || Boolean(h.international) === (f.international === 'yes')));
  return `<div class="section-head"><div><h2>${t('listed')}</h2><p role="status">${t('resultCount',{count:visible.length})}</p></div>
    ${action('show-hospital-compare','hospitalCompare',{extra:state.hospitalCompare.size < 2 ? 'disabled' : ''})}</div>
    ${state.hospitalCompare.size ? `<div class="compare-selection">${[...state.hospitalCompare].map(id => `<button class="selection-chip" type="button" data-action="hospital-compare" data-value="${id}">${local(byHospital[id].name)} ${icon('x')}<span class="sr-only">${t('remove')}</span></button>`).join('')}</div>` : ''}
    ${visible.length ? `<div class="card-grid">${visible.map(hospital => {
      const selected = state.hospitalCompare.has(hospital.id);
      return `<article class="surface directory-card ${selected ? 'active-card' : ''}"><div class="card-top"><span class="icon-tile">${icon('hospital')}</span>${pill('sourceChecked')}</div>
        <div class="eyebrow">${cityName(hospital.city)} · ${t(hospital.type)}</div><h3>${local(hospital.name)}</h3>
        <p>${local(hospital.international)}</p>${tags(hospital.services)}
        <div class="actions">${action('hospital-detail','inspect',{value:hospital.id})}${action('hospital-compare',selected ? 'remove' : 'compare',{value:hospital.id,kind:selected ? 'soft' : 'quiet',extra:`aria-pressed="${selected}"`})}</div></article>`;
    }).join('')}</div>` : `<p class="surface empty">${t('emptyHosp')}</p>`}`;
}

function sourceBlock(id) {
  const entry = sources[id];
  const name = entry.name[state.lang] || entry.name.en || entry.name;
  return `<div class="source-block"><div>${pill(entry.status)} <strong>${esc(name)}</strong> ${entry.accessed ? `<time datetime="${entry.accessed}">${entry.accessed}</time>` : ''}</div>
    <p>${local(entry.method)} ${local(entry.limitations)}</p>
    <div class="actions">${entry.urls.map((url, index) => external(url,entry.urls.length > 1 ? 'sourceIndex' : 'source',{index:index+1})).join('')}</div></div>`;
}

const citySource = city => sourceBlock(city.source);
const compact = (label, value) => `<div><dt>${t(label)}</dt><dd>${value}</dd></div>`;

export function getDialog({type,value}) {
  if (type === 'hospital-detail') {
    const h = byHospital[value];
    const city = byCity[h.city];
    return [local(h.name), `<p>${local(h.description)}</p><dl class="profile-list">
      ${compact('city',cityName(h.city))}${compact('hospitalType',t(h.type))}${compact('classification',local(h.classification))}
      ${compact('specialty',tags(h.services))}${compact('intlFilter',local(h.international))}${compact('transport',local(city.gateway))}
      ${compact('availability',t('unknown'))}
    </dl><div class="actions">${external(h.official,'official')}</div>${sourceBlock(h.source)}`];
  }
  if (type === 'city-detail') {
    const city = byCity[value];
    return [local(city.name), `<p>${local(city.description)}</p><p>${local(city.gateway)}</p>${citySource(city)}${sourceBlock('travel')}`];
  }
  if (type === 'show-hospital-compare') {
    const list = [...state.hospitalCompare].map(id => byHospital[id]);
    const row = (label, view) => [t(label),...list.map(view)];
    return [t('hospitalCompare'), `<p>${t('comparisonNote')}</p>${table(t('compareField'),list.map(h => local(h.name)),[
      row('city',h => cityName(h.city)),row('hospitalType',h => t(h.type)),row('classification',h => local(h.classification)),
      row('specialty',h => h.services.map(serviceName).join(' · ')),row('intlFilter',h => local(h.international)),
      row('transport',h => local(byCity[h.city].gateway)),row('official',h => external(h.official,'official')),
      row('availability',() => t('unknown')),
      row('source',h => external(sources[h.source].urls[0]))
    ])}`];
  }
  const list = [...state.cityCompare].map(id => byCity[id]);
  const row = (label, view) => [t(label),...list.map(view)];
  return [t('cityCompare'), table(t('compareField'),list.map(city => local(city.name)),[
    row('province',city => local(city.region)),row('transport',city => local(city.gateway)),row('stay',city => range(city.hotels)),
    row('listed',city => hospitalsAt(city.id).map(h => local(h.name)).join('<br>')),row('source',city => external(sources[city.source].urls[0]))
  ])];
}

export function methodology() {
  return `<details class="method surface" id="methodology"><summary>${t('methodology')}</summary>
    <div class="method-content"><p>${t('methodCopy')}</p><p>${t('fxNote')}</p><h3>${t('methodStatus')}</h3>
    <dl class="profile-list">${['sourceChecked','indicative','illustrative'].map(key => compact(key,t(key+'Def'))).join('')}</dl>
    <details><summary>${t('sourceDetails')}</summary>${Object.keys(sources).map(sourceBlock).join('')}</details></div>
  </details>`;
}
