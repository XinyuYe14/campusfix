# CampusFix

A Progressive Web App (PWA) for reporting problems on a university campus, such as broken lights, water leaks, damaged furniture or litter.
Built with React and Vite for COMP10013 Dynamic Web Technologies (CW01, Project Idea 4: Reporting App for large outdoor site).

- **Live app:** https://outdoor-report.vercel.app
- **Repository:** https://github.com/XinyuYe14/outdoor-report

## Features

| Feature | How it works |
|---|---|
| Create, read, update and delete reports | React state with a custom `usePersistedState` hook |
| Reports saved on the device | `localStorage` (text data) |
| Photos saved on the device | IndexedDB through Dexie, using the same id as the report |
| Category filter | Filter the list by category |
| Location | Geolocation API, with a link to OpenStreetMap |
| Photo | Camera through `react-webcam` |
| Direction | Device orientation (compass) |
| Share a report | Web Share API, with an email fallback |
| Offline notice | `online` / `offline` events |
| Installable app | Web App Manifest and a service worker |
| Automatic deployment | GitHub Actions deployment agent (Week 8) |

## Requirements

- [Node.js](https://nodejs.org) 20 or newer (tested with Node.js 24)
- npm (comes with Node.js)
- Git
- A modern browser (Chrome or Safari). Camera, location and compass need HTTPS or `localhost`.

## Install and run

```bash
git clone https://github.com/XinyuYe14/outdoor-report.git
cd outdoor-report
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

Other commands:

```bash
npm run lint      # check the code with ESLint
npm run build     # build the app into the dist folder
npm run preview   # preview the built app
```

## How to use the app

1. **Add a report:** choose a category, write a description, then press **Add report**.
2. **Add location (optional):** press **Add location** and allow location access.
3. **Add direction (optional):** press **Add direction**. On iPhone, allow motion and orientation access.
4. **Add a photo (optional):** press **Take photo**, then **Capture**.
5. **View reports:** reports are listed newest first. Use the drop-down menu to filter by category.
6. **Edit:** press **Edit**, change the category or description, then **Save**.
7. **Retake photo:** press **Retake photo** on a report.
8. **Share:** press **Share** to send the report (and photo) through another app.
9. **Delete:** press **Delete** to remove a report and its photo.
10. **Install:** in Chrome press **Install** in the address bar. On iPhone use Safari → Share → **Add to Home Screen**.

Data is stored only on the device and browser you use. It is not uploaded to a server.

## Project structure

```
src/
  App.jsx                 main page and CRUD functions
  usePersistedState.js    saves state in localStorage
  db.js                   Dexie database for photos
  categories.js           list of categories
  compass.js              turns degrees into N, NE, E...
  components/
    ReportForm.jsx        form for a new report
    Report.jsx            one report (view, edit, share, delete)
    Camera.jsx            camera with react-webcam
public/
  manifest.json           web app manifest
  service-worker.js       caches files for offline use
  health.json             read by the deployment agent's health check
agent.cjs                 deployment agent
.github/workflows/        GitHub Actions workflow
vercel.json               turns off Vercel's own Git deployments
```

## Deployment

Every push to `main` runs the **Deployment Agent** workflow (`.github/workflows/deploy-agent.yml`).
The agent (`agent.cjs`, based on the Week 8 agentic-deploy-demo) follows an observe, decide, act loop:

1. `lintCode()` runs ESLint
2. `buildApp()` builds the app with the Vercel CLI
3. `checkPWA()` checks that `manifest.json`, `service-worker.js` and `health.json` are in the build
4. `deploy()` and `promote()` put the new version live
5. `checkHealth()` checks the live site, and `rollback()` returns to the previous version if it fails (at most once)

To use it in your own copy, add these in **Settings → Secrets and variables → Actions**:

- Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
- Variable: `PRODUCTION_URL` (for example `https://outdoor-report.vercel.app`)

## Libraries

- [React](https://react.dev) and [Vite](https://vite.dev)
- [react-webcam](https://www.npmjs.com/package/react-webcam)
- [Dexie](https://dexie.org) and dexie-react-hooks
