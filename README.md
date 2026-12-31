# React Job Tracker Pro

A polished React dashboard for tracking job applications from first application to offer — built as a Level 3 project in a daily, level-by-level portfolio series (HTML/CSS/JavaScript → API dashboard → React).

## Features

- **Full CRUD** — add, edit and delete applications with company, role, location, status, date, job link and notes
- **Pipeline statuses** — Applied, Shortlisted, Interview, Offer and Rejected, with one-click status filters
- **Live search** across company, role, location and notes
- **Sorting** by newest, oldest or company name
- **Dashboard stats** — total, active, interviews and progress rate
- **CSV export** for sharing or backing up the tracker
- **Local persistence** with `localStorage`, so data survives page refreshes
- **Accessible, responsive UI** — labelled controls, visible focus states and a mobile layout

## Tech stack

- React 18 (hooks: `useState`, `useEffect`, `useMemo`)
- Vite
- Plain CSS (no UI framework)
- Node built-in test runner for the business logic

## Project structure

```text
src/
  App.jsx                  Dashboard UI and state
  main.jsx                 React entry point
  styles.css               Responsive styling
  lib/
    tracker-utils.js       Filtering, sorting, stats and CSV logic
    tracker-utils.test.js  Unit tests
```

Keeping the filtering, sorting, summary and CSV logic in pure functions under `src/lib/` makes it independently testable and keeps the component focused on rendering.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Tests

```bash
npm test
```

Six unit tests cover input normalisation and validation, combined search/status filtering, all three sort orders, summary statistics and CSV quote escaping.

## Build for production

```bash
npm run build
```

## What this demonstrates

- Component state design with derived data via `useMemo`
- Form handling with validation and edit mode
- Persisting client state safely with `localStorage` (with a guarded parse)
- Separating pure business logic from UI and proving it with tests
- Exporting user data to CSV with correct escaping

## Author

Tushar Bhalerao — Frontend Developer (React, JavaScript, HTML5, CSS3) with frontend QA/testing experience.
GitHub: https://github.com/tushar-bhalerao-dev

## Licence

MIT — see [LICENSE](LICENSE).
