# CareAtlas International V2 implementation and testing report

27 November 2026

## Baseline and implementation

The desktop handoff contained a single `index.html` without a Git working directory. I staged an exact local backup before editing. Its SHA-256 is `7542b6ff4498199ca797e30d658984d25cf71f146f4152fcf1ed20947b4152b8`. The live Vercel HTML matched that backup byte for byte. The GitHub snapshot at `3e7837d309283f7358aaa543d89a07cbb50ab840` has the same content when normalized for line endings.

The original map loaded ECharts and boundary data from two external servers, and Google Fonts added separate runtime requests. The original directory included fictional providers and unsourced estimates for procedures, stays and recovery. V2 retains the CareAtlas identity, map-led discovery, pricing comparisons, and local brief export. It uses published hospital profiles, consistent outpatient example scopes and a logistics-only itinerary. No external AI, map or font service is required.

The replacement `index.html` loads a small browser application. `src/` contains translations, UI templates, route and interaction logic, and the map and budget modules. `data/` holds the bilingual directory, market and travel pricing assumptions, four fictional scenarios, source metadata and locally simplified boundaries. `assets/` contains the styles, SVG mark, Shanghai concept image, ECharts distribution and its license files. `scripts/` contains the preview server and tests. `package.json` and its lockfile configure local commands and the development-only browser test dependency. `vercel.json` configures static hosting. The [README](README.md) covers preview startup, GitHub branching and Vercel deployment.

- **Directory and map** cover five cities and eight hospital profiles. The map loads same-origin ECharts 5.6.0 and Natural Earth data only when needed. Map markers and the results list share destination state. The map panel can fail independently of the filter, compare, bookmark and planning controls.
- **Cost intelligence** covers eight service categories, seven modeled markets and USD, CNY and EUR. The calculator separates the medical allowance from lodging, transport, interpretation and coordination and shows the midpoint allocation. Its editable low and high bounds propagate into the planner.
- **Planner and concierge** support an editable six-step draft, local save and reset, a print layout, text export, and rule-based bilingual prompts with navigation and sample generation. The draft stores only selected options and currency. The concierge does not echo or persist typed text.
- **Presentation flow** includes a dataset-driven dashboard and four clearly labeled fictional scenarios. The guide preselects directory and budget items, and presenters can pause it for free exploration and resume at the same step.

## Source checks and data limits

Source metadata is visible in the website and recorded in `data/sources.js`, including access dates and field-level scope. The review covered names, locations, publicly listed departments and international service descriptions when available. Public listings do not establish appointment availability, a bundled outpatient service, an affiliation with CareAtlas or a clinical recommendation. Grades are shown for Peking Union and HKU–Shenzhen, using the institutions’ own public descriptions. [Peking Union classification](https://ims.pumch.cn/guide/1.html) · [HKU–Shenzhen hospital profile](https://www.hku-szh.org/xgdxszyy/yygk/yyjs/index.html)

- **Hospital sources** include public hospital and municipal directories. The English service listing for Ruijin and the West China Hospital International Medical Center were checked. Unknown classifications or service details are left unavailable. [Shanghai Municipal Commission of Health](https://english.shanghai.gov.cn/en-FindaHospital/20241014/c1033495f786489db7adbad3a62c3ecf.html) · [West China Hospital](https://www.wchscu.cn/details/50466.html?_wap=1)
- **Transportation sources** include official pages on airport and rail infrastructure in Beijing, Shanghai, Chengdu, Guangzhou and Shenzhen. Schedules, transfer prices, hotel rates and current route availability were outside the checks. [Shanghai basic facts](https://english.shanghai.gov.cn/assets/Download/2022-ShanghaiBasicFacts.pdf) · [Shenzhen travel guide](https://www.sz.gov.cn/en_szgov/travel/guide/)
- **Medical prices** use modeled self-pay bands. A Shanghai public price notice helped check the imaging scope, and a private provider’s listed charge helped set the upper bound of the China imaging example. The other market rows lack equivalent price series and should be read as fictional demonstration assumptions. Travel budgets use illustrative room, transit and support allowances. [Shanghai imaging notice](https://www.shanghai.gov.cn/gwk/search/content/b0e74c826d424e339e1094a7ed0144c7) · [Shanghai International Medical Center price list](https://simc.aioclinic.com/zh-CN/serviceGuide/price)
- **Currency conversion** uses the historical ECB snapshot of 31 December 2025 and performs no live exchange-rate requests. [ECB reference rates](https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2025/12/20251231.pdf)
- **Basemap** uses the public-domain Natural Earth Admin-1 v5.1.1 data. The selected features use the CHN admin code and are simplified and rounded for orientation. It uses the publisher’s default boundary conventions. The hero is generated concept imagery. [Natural Earth data](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/) · [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/)

## Verification

| Check | Observed result |
| --- | --- |
| Node model and data tests | Five tests passed, including message parity, directory integrity, formulas, draft validation and bilingual filters. |
| Windows Chrome via Playwright | Full workflow passed. Covered map zoom/reset and selection, search and bookmarks, hospital comparison limit, custom cost range, currency conversion, language and draft reload, print-mode rendering, text export, demo and concierge. |
| Playwright WebKit on Windows | The same full workflow passed, including touch emulation and the fallbacks. |
| Responsive sweep | All seven routes checked at 320, 375, 390, 768, 1024, 1440 and 1920 px in Chrome and WebKit. No horizontal page overflow was detected. Touch selection, mobile guided demo, and a landscape map load passed in emulation. |
| Request isolation and failure recovery | Both engines started with non-local requests blocked and no attempted third-party requests. Forced failure of the local geometry request produced the localized fallback and the city list remained interactive. No uncaught page exceptions were recorded during the tested flows. |
| Accessibility and print | axe-core 4.14.1 reported zero WCAG 2.0/2.1 A/AA violations on the initial state of the seven routes in both languages. Tests exercised keyboard dismissal, focusable alternatives to map markers, and the print control. Chrome produced a one-page sample Chinese PDF. |
| Microsoft Edge | The installed Edge executable did not expose an automatable browser session. No Edge compatibility result is claimed. |
| Other physical devices | Native Safari on macOS/iPhone, Android Chrome on a handset, and physical tablets were outside the available test environment. Playwright WebKit and viewport/touch emulation provided coverage. |
| Hosting | Static configuration was prepared. GitHub pushes and Vercel deployments were outside this implementation run. |

The scoped directory supports stakeholder demonstrations. Provider availability, production hosting behavior, and market pricing remain separate verification tasks.
