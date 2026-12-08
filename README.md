# Solar Monitor (React sample)

Sample solar power plant monitoring dashboard with login and dummy data.

## Run
Needs Node.js 20.19+ (or 22+).

```
npm install
npm run dev
```
Browser opens at http://localhost:5173

Demo login: **admin** / **admin123**

## Files
- `src/data/sampleData.js` sample numbers (edit here)
- `src/hooks/useLiveData.js` simulates live values every 2 s (later: backend API)
- `src/pages/` one file per sidebar page (Overview, Inverters, Meters, Energy Analysis, Performance, Alarms, Reports, Settings)
- `src/components/` Login, Sidebar, Topbar, popups and one file per dashboard widget
- `src/data/history.js` sample 30-day / 12-month / yearly history
- Settings and users are saved in the browser (localStorage) in this sample
- `src/style.css` colours and layout

Login is checked in the browser only (sample). The real version will check it on the backend.
