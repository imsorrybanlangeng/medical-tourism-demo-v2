const mapURL = new URL('../data/china-provinces.json', import.meta.url);
const chartURL = new URL('../assets/vendor/echarts.min.js', import.meta.url);
let resources;

async function loadResources() {
  const loadGeo = async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),6500);
    try {
      const response = await fetch(mapURL,{signal:controller.signal});
      if (!response.ok) throw new Error('Map data unavailable');
      return await response.json();
    } finally { clearTimeout(timeout); }
  };
  resources ??= Promise.all([
    new Promise((resolve, reject) => {
      if (window.echarts) return resolve(window.echarts);
      const script = document.createElement('script');
      const timer = setTimeout(() => { script.remove(); reject(new Error('Map script timeout')); }, 6500);
      const finish = callback => { clearTimeout(timer); callback(); };
      script.src = chartURL;
      script.onload = () => finish(() => window.echarts ? resolve(window.echarts) : reject(new Error('Missing map library')));
      script.onerror = () => finish(() => reject(new Error('Map script failed')));
      document.head.append(script);
    }),
    loadGeo()
  ]).then(([echarts, geo]) => {
    if (!geo.features?.length) throw new Error('Empty map');
    echarts.registerMap('careatlas-provinces', geo);
    return {echarts, geo};
  }).catch(error => { resources = undefined; throw error; });
  return resources;
}

export function createMap({element, layer, status, controls, t, getState, onSelect}) {
  let disposed = false;
  let chart;
  let geo;
  let observer;
  let active;

  function position() {
    if (!chart || !active) return;
    for (const marker of layer.children) {
      const city = active.cities.find(entry => entry.id === marker.dataset.value);
      const [x,y] = chart.convertToPixel({geoIndex:0}, city.coordinates) || [];
      marker.hidden = !Number.isFinite(x) || !Number.isFinite(y) || x < 32 || y < 24
        || x > element.clientWidth - 34 || y > element.clientHeight - 30;
      marker.style.left = x + 'px';
      marker.style.top = y + 'px';
    }
  }

  function update() {
    if (!chart) return;
    active = getState();
    const selected = active.cities.find(city => city.id === active.selected);
    chart.setOption({
      animation:false,
      tooltip:{
        trigger:'item', triggerOn:'mousemove', confine:true, renderMode:'richText',
        formatter:({name}) => {
          const properties = geo.features.find(feature => feature.properties.name === name)?.properties;
          return (active.lang === 'zh' ? properties?.zh : properties?.name) || name;
        }
      },
      geo:{
        map:'careatlas-provinces', roam:true, zoom:active.view?.zoom || 1, center:active.view?.center || null,
        layoutCenter:['50%','48%'], layoutSize:'87%', scaleLimit:{min:1,max:5},
        itemStyle:{areaColor:'#dde9e2',borderColor:'#f9fcf9',borderWidth:1},
        emphasis:{itemStyle:{areaColor:'#adcbbc'},label:{show:false}},
        regions:geo.features.map(({properties:{name}}) => ({name,itemStyle:{areaColor:name === selected?.province ? '#8ab7a7' : '#dde9e2'}}))
      }
    });
    position();
  }

  function readView() {
    const {zoom,center} = chart.getOption().geo[0];
    return {zoom,center};
  }

  function revealSelected() {
    if (!chart || !active.view) return;
    const marker = [...layer.children].find(button => button.dataset.value === active.selected);
    const city = active.cities.find(entry => entry.id === active.selected);
    if (!marker?.hidden || !city) return;
    getState().setView({...readView(),center:city.coordinates});
    update();
  }

  loadResources().then(result => {
    if (disposed) return;
    geo = result.geo;
    chart = result.echarts.init(element, null, {renderer:'svg'});
    update();
    chart.on('georoam', () => {
      getState().setView(readView());
      position();
    });
    chart.on('click', params => {
      const city = active.cities.find(entry => entry.province === params.name);
      if (city) onSelect(city.id);
    });
    observer = new ResizeObserver(() => { chart.resize(); position(); });
    observer.observe(element);
    status.hidden = true;
    controls.querySelectorAll('button').forEach(button => { button.disabled = false; });
    element.dataset.ready = 'true';
  }).catch(() => {
    if (disposed) return;
    chart?.dispose();
    chart = undefined;
    element.parentElement.dataset.failed = 'true';
    status.hidden = false;
    status.dataset.failed = 'true';
    status.textContent = t('mapFail');
  });

  return {
    update,
    revealSelected,
    zoom(factor) {
      if (!chart) return;
      const view = readView();
      getState().setView({center:view.center,zoom:Math.min(5, Math.max(1, view.zoom * factor))});
      update();
    },
    reset() { getState().setView(null); update(); },
    dispose() { disposed = true; observer?.disconnect(); chart?.dispose(); }
  };
}
