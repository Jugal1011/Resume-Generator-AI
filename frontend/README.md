# ResumeForge Frontend

React + TypeScript + Tailwind CSS frontend for the Spring Boot AI Resume Generator backend (`../backend`).

## Prerequisites
- Node.js 18+ and npm
- Backend running on `http://localhost:8080` (with PostgreSQL via `docker compose up -d` and `HF_TOKEN` configured)

## Commands
```bash
npm install
npm run dev       # Starts Vite dev server at http://localhost:5173 (proxies /api -> http://localhost:8080)
npm run build     # Type-checks and builds production bundle into dist/
npm run preview   # Previews the production build locally
```

## API Integration
All requests use relative `/api` paths (configurable via `VITE_API_BASE_URL`), proxied in development by [vite.config.ts](./vite.config.ts) to `http://localhost:8080`:

- `GET /api/profile` — Loads the saved `MasterProfile`
- `PUT /api/profile` — Saves/updates the `MasterProfile`
- `POST /api/resumes/generate` — Sends `{ companyName, jobTitle, jobDescription }`, receives `application/pdf` with `X-Resume-Id` header
- `GET /api/resumes/history` — Lists saved `GeneratedResume` entries ordered newest first

## Features
- **Overview Dashboard**: Live backend status, profile completeness score, KPI metrics, and recent tailored resumes.
- **Master Profile Editor**: Structured editors for personal info, summary, interactive skill tags, and pipe-delimited Experience / Projects / Education cards (with raw text mode toggle and JSON import/export).
- **Tailor & Generate Studio**: Split-pane job description form and live A4 PDF preview (with Backend PDF / Editorial View toggle, download, open in new tab, and print).
- **Resume History Inspector**: Searchable archive with formatted resume preview, plain-text copy, job description viewer, raw JSON view, session PDF download, and one-click Reuse JD.
