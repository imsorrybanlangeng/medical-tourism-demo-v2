# CareAtlas International V2

CareAtlas is a bilingual stakeholder demonstration for exploring medical destinations in China and building a sample travel proposal. The source runs as a static website. A browser handles routing, filtering, calculations, and the rule-based concierge. No runtime package installation, account, API key, or backend is required.

## Start the local preview

Extract the archive and open a terminal in the `CareAtlas-V2` folder. Use Node.js 20 or newer.

```powershell
npm.cmd run start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173/). Use `npm` in place of `npm.cmd` on macOS and Linux. Keep the terminal running during the preview. The map and other assets load from this local server. Opening `index.html` directly as a file will prevent the browser from loading its JavaScript modules.

For a stakeholder walkthrough, open **Demo Experience** and choose **Health screening in Shanghai** or one of the other fictional scenarios. The guide goes through the map, hospital shortlist, calculator, trip preferences and proposal. Use the proposal’s print control and select **Save as PDF** in the browser dialog. **Download text** exports the proposal as a local text file.

English is the default. The navigation switch updates the current view in place and remembers the language. Choosing **Save draft** stores the current planner selections and currency on the current browser and origin. Bookmarks, shortlists, map view, and concierge context are kept for the open session. The concierge uses typed text transiently to select a canned response. It does not echo, retain, or send the input. Starting a fictional scenario populates the current working selections. A saved draft changes when **Save draft** or **Reset draft** is used.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html` | Application shell and accessibility landmarks |
| `assets/site.css` | Responsive visual system, map overlays and print layout |
| `assets/vendor/` | Apache ECharts 5.6.0 with upstream license and notice |
| `data/directory.js` | Bilingual destination, hospital and service directory |
| `data/pricing.js` | Sample self-pay bands, travel assumptions and fixed FX snapshot |
| `data/sources.js` | Source names, links, access dates, provenance, and limits |
| `data/china-provinces.json` | Simplified Natural Earth Admin-1 geometry |
| `data/scenarios.js` | Four fictional scenarios and the walkthrough sequence |
| `src/en.js` and `src/zh.js` | Centralized UI dictionaries |
| `src/app.js` and `src/ui.js` | Routing, interactions, UI primitives and browser state |
| `src/explorer.js`, `src/budget.js` and `src/pages.js` | Page views, charts, comparisons, and itinerary output |
| `src/map.js` and `src/model.js` | Map loading, filters, validation and budget calculations |
| `scripts/` | Light local server and reproducible test suites |
| `vercel.json` | Static Vercel project configuration |

## Run the checks

```powershell
npm.cmd test
npm.cmd ci
npm.cmd run test:e2e
```

The browser suite starts the local server when `CAREATLAS_URL` is unset. It uses installed Chrome by default. To also run Playwright WebKit, install the matching browser build and select both engines.

```powershell
npx.cmd playwright-core install webkit
$env:CAREATLAS_ENGINES = 'chrome,webkit'
npm.cmd run test:e2e
```

Use `edge` in `CAREATLAS_ENGINES` to select installed Microsoft Edge. Optional `CAREATLAS_ARTIFACTS` names a directory for Chrome screenshots and the print PDF. Set `CAREATLAS_URL` to an already running local preview to reuse it.

## Publish a GitHub branch and create a Vercel preview

1. Clone the existing repository and create a separate branch.

   ```powershell
   git clone https://github.com/imsorrybanlangeng/medical-tourism-demo.git
   cd medical-tourism-demo
   git switch -c careatlas-v2
   ```

2. Copy the contents of the extracted `CareAtlas-V2` folder into the branch checkout, including `.gitignore` and `vercel.json`. Review the diff and run the local checks.

   ```powershell
   git add -A
   git diff --cached --stat
   git commit -m "Upgrade CareAtlas International prototype to V2"
   git push -u origin careatlas-v2
   ```

3. For an existing Vercel project, confirm its **Production** branch under **Settings → Environments** before pushing. With the GitHub integration enabled, the separate branch receives a Preview deployment. Open its Preview URL from Vercel’s **Deployments** list or the pull request checks. A merge into the configured Production branch is a separate release decision. [Vercel Git deployments](https://vercel.com/docs/git)
4. The project uses framework preset **Other**, repository root **.**, static output **.**, and no install or build step. `vercel.json` supplies these settings. If you prefer a separate project, import a separate GitHub repository at Vercel and connect it to a new project without attaching the existing production domain. [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build)
5. On the Preview URL, test bilingual navigation, map markers, the blocked-map fallback, budget updates, demo completion and PDF printing before merging. HTTPS and third-party availability depend on the host. The app’s map and workflows use same-origin assets.

## Data and artwork

Open **Data & Methodology** in the app for the status labels, pricing assumptions and source links. See [the implementation and testing report](IMPLEMENTATION-REPORT.md) for verification coverage. The Shanghai hero is generated concept artwork. The basemap uses public-domain Natural Earth v5.1.1 data with a low-detail regional extent suitable for orientation. [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/)
