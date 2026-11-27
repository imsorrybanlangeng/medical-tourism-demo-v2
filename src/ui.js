import en from './en.js';
import zh from './zh.js';
import {blankPlan, initialFilters, cleanPlan, formatCurrency} from './model.js';
import {byService, byCity} from '../data/directory.js';
import {markets} from '../data/pricing.js';

export const storage = {
  read(key) {
    try { return JSON.parse(localStorage.getItem('careatlas-v2-' + key)); } catch { return null; }
  },
  write(key, value) {
    try { localStorage.setItem('careatlas-v2-' + key, JSON.stringify(value)); return true; } catch { return false; }
  },
  remove(key) {
    try { localStorage.removeItem('careatlas-v2-' + key); return true; } catch { return false; }
  }
};

export const routes = ['overview','destinations','services','hospitals','costs','planner','demo'];
export const getRoute = () => routes.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
export const state = {
  lang:storage.read('language') === 'zh' ? 'zh' : 'en',
  plan:cleanPlan(storage.read('plan')),
  route:getRoute(), menu:false, currency:'USD', calculator:{...blankPlan(), city:'shanghai', service:'screening'},
  markets:new Set(markets), destination:'shanghai', filters:initialFilters(), saved:new Set(), cityCompare:new Set(),
  hospitalCompare:new Set(), hospitalFilters:{query:'', city:'', specialty:'', international:''},
  mapView:null, overviewCity:'', dialog:null, conciergeOpen:false, conciergeIntent:null, demo:null,
  planMessage:'', budgetFocus:null, previewService:'screening'
};

const dictionaries = {en,zh};
export const t = (key, params = {}) => (dictionaries[state.lang][key] ?? key)
  .replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '');
export const local = item => item?.[state.lang] || t('unknown');
export const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
export const el = id => document.getElementById(id);
export const money = (amount, currency = state.currency) => formatCurrency(amount, currency, state.lang);
export const range = (values, currency = state.currency) => values.map(value => money(value, currency)).join(' – ');
export const serviceName = id => local(byService[id]?.name);
export const cityName = id => local(byCity[id]?.name);
export const pill = (key, kind = '') => `<span class="pill ${kind}">${t(key)}</span>`;
export const tags = ids => `<div class="tags">${ids.map(id => `<span>${serviceName(id)}</span>`).join('')}</div>`;

const paths = {
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 5-5 2 2-5 5-2Z"/>',
  hospital:'<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M3 21h18M9 8h6m-3-3v6m-3 10v-6h6v6"/>',
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8H10a2 2 0 1 0 0 4h4a2 2 0 0 1 0 4H9m3-10v12"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
  chat:'<path d="M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z"/><path d="M8 11h8m-8 3h5"/>',
  plane:'<path d="m22 2-7 20-4-9-9-4 20-7zM22 2 11 13"/>',
  train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14m-11 7-2 3m10-3 2 3M9 15h.01m6 0h.01"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  reset:'<path d="M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6"/>',
  bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
  dental:'<path d="M12 5c-3-3-9-3-8 4 .4 3 1 11 4 11 2 0 1-7 4-7s2 7 4 7c3 0 3.6-8 4-11 1-7-5-7-8-4z"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  bone:'<path d="m8 11 3-3a3 3 0 1 1 4-4 3 3 0 1 1 4 4l-3 3-5 5a3 3 0 1 1-4 4 3 3 0 1 1-4-4l5-5Z"/>',
  rehab:'<circle cx="14" cy="5" r="2"/><path d="m6 10 5-2 4 5 5 1m-8-4-3 6-5 3m5-3 5 2 2 4"/>',
  heart:'<path d="M20.8 6.8a5 5 0 0 0-7 0L12 8.6l-1.8-1.8a5 5 0 0 0-7 7l1.8 1.8 7 6 7-6 1.8-1.8a5 5 0 0 0 0-7Z"/>',
  ribbon:'<path d="M6 21c5-6 11-12 10-16-1-4-7-4-8 0-1 4 5 10 10 16M8.5 4.5h7"/>',
  scan:'<path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5M8 12h8"/><circle cx="12" cy="12" r="4"/>'
};
export const icon = name => `<svg class="icon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${paths[name] || paths.compass}</svg>`;

export function action(name, label, {value='', kind='secondary', glyph='', extra=''}={}) {
  return `<button type="button" class="button ${kind}" data-action="${name}" data-value="${esc(value)}" ${extra}>${glyph ? icon(glyph) : ''}${t(label)}</button>`;
}

export const link = (route, label = route, kind = 'secondary', glyph = '') => `<a class="button ${kind}" href="#${route}">${glyph ? icon(glyph) : ''}${t(label)}</a>`;
export const external = (url, label = 'source', params) => `<a class="text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t(label,params)}</a>`;
export const heading = (route, copy) => `<header class="page-heading"><div class="wrap"><h1 id="page-title" tabindex="-1">${t(route)}</h1><p>${t(copy)}</p></div></header>`;
export const option = (value, text, selected) => `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(text)}</option>`;

export function select(group, id, label, values, selected) {
  return `<label class="field"><span>${t(label)}</span><select data-group="${group}" data-field="${id}" id="${group}-${id}">${values.map(([value,name]) => option(value,name,selected)).join('')}</select></label>`;
}

export function searchField(group, id, label, value, placeholder = '', list = '') {
  return `<label class="field"><span>${t(label)}</span><input type="search" id="${group}-${id}" autocomplete="off" data-group="${group}" data-field="${id}" value="${esc(value)}" ${placeholder ? `placeholder="${t(placeholder)}"` : ''} ${list ? `list="${list}"` : ''}></label>`;
}

export function numberField(group, id, label, value, min, max) {
  return `<label class="field"><span>${t(label)}</span><input type="number" inputmode="numeric" data-group="${group}" data-field="${id}" id="${group}-${id}" value="${value}" min="${min}" max="${max}" step="1" required></label>`;
}

export const all = options => [['',t('all')], ...options];
export const cityOptions = cities => cities.map(city => [city.id,local(city.name)]);
export const serviceOptions = services => services.map(service => [service.id,local(service.name)]);

export function table(first, columns, rows) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${t('dialogCompareHint')}"><table><thead><tr><th scope="col">${first}</th>${columns.map(value => `<th scope="col">${value}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
