import {byCity, byHospital, byService, destinations, hospitalsAt} from '../data/directory.js';
import {costRanges, rateSnapshot, transportPrices, lodgingFactors, interpretationRange, coordinationRange} from '../data/pricing.js';

export const initialFilters = () => ({query:'', province:'', specialty:'', hospital:'', international:'', access:'', ceiling:'', saved:false});
export const defaultSettings = () => ({nights:4, companions:0, lodging:'comfort', transport:'taxi', interpretation:1, coordination:false, mode:'defaultRange', low:130, high:420});
export const blankPlan = () => ({service:'', city:'', hospital:'', ...defaultSettings(), stage:0});
export const clamp = (value, min, max) => Math.max(min, Math.min(max, Math.trunc(Number(value) || 0)));
export const midpoint = ([low, high]) => (low + high) / 2;

export function cleanPlan(plan) {
  if (!plan || typeof plan !== 'object') return blankPlan();
  const city = Object.hasOwn(byCity, plan.city) ? plan.city : '';
  const service = Object.hasOwn(byService, plan.service) ? plan.service : '';
  const hospital = Object.hasOwn(byHospital, plan.hospital) && byHospital[plan.hospital].city === city ? plan.hospital : '';
  return {
    city, service, hospital,
    stage:clamp(plan.stage, 0, service && city ? 5 : Number(Boolean(service))),
    nights:clamp(plan.nights ?? 4, 1, 60), companions:clamp(plan.companions, 0, 5),
    lodging:Object.hasOwn(lodgingFactors, plan.lodging) ? plan.lodging : 'comfort',
    transport:Object.hasOwn(transportPrices, plan.transport) ? plan.transport : 'taxi',
    interpretation:clamp(plan.interpretation, 0, clamp(plan.nights ?? 4, 1, 60) + 1),
    coordination:plan.coordination === true,
    mode:plan.mode === 'customRange' ? 'customRange' : 'defaultRange',
    low:clamp(plan.low ?? 130, 0, 1000000), high:clamp(plan.high ?? 420, 0, 1000000)
  };
}

export function costModel(settings) {
  const plan = cleanPlan(settings);
  if (!plan.city || !plan.service || (plan.mode === 'customRange' && plan.high < plan.low)) return null;
  const travelers = plan.companions + 1;
  const rooms = Math.ceil(travelers / 2);
  const scale = (range, factor) => range.map(value => Math.round(value * factor));
  const parts = {
    medical:plan.mode === 'customRange' ? [plan.low, plan.high] : costRanges[plan.service][0],
    lodging:scale(byCity[plan.city].hotels, lodgingFactors[plan.lodging] * rooms * plan.nights),
    transportCost:scale(transportPrices[plan.transport], travelers * (plan.nights + 1)),
    other:scale(interpretationRange, plan.interpretation).map((value, i) => value + (plan.coordination ? coordinationRange[i] : 0))
  };
  return {parts, total:[0,1].map(i => Object.values(parts).reduce((sum, range) => sum + range[i], 0)), travelers, rooms};
}

export function formatCurrency(value, currency, language) {
  const rates = rateSnapshot.perEUR;
  return new Intl.NumberFormat(language === 'zh' ? 'zh-CN' : 'en-US', {
    style:'currency', currency, currencyDisplay:'code', maximumFractionDigits:0
  }).format(value * rates[currency] / rates.USD);
}

export const normalize = value => String(value).normalize('NFKC').trim().toLowerCase();
export const matches = (query, ...values) => values.flatMap(value => typeof value === 'object' ? Object.values(value) : value).some(value => normalize(value).includes(normalize(query)));

export function findDestinations(filters, saved) {
  return destinations.filter(city => {
    const directory = hospitalsAt(city.id);
    return matches(filters.query, city.name, city.region)
      && (!filters.province || city.province === filters.province)
      && (!filters.specialty || directory.some(h => h.services.includes(filters.specialty)))
      && (!filters.hospital || directory.some(h => h.id === filters.hospital))
      && (!filters.international || directory.some(h => Boolean(h.international) === (filters.international === 'yes')))
      && (!filters.access || city.access.includes(filters.access))
      && (!filters.ceiling || city.hotels[1] <= Number(filters.ceiling))
      && (!filters.saved || saved.has(city.id));
  });
}
