# Satellite Telemetry Dashboard

React + TypeScript dashboard for viewing, filtering, adding, and deleting satellite telemetry. Connects to the Satellite Telemetry API at https://github.com/ChipDale729/satellite-telemetry-api.

Live demo: https://satellite-telemetry-dashboard-pi.vercel.app (API: https://satellite-telemetry-api.onrender.com). It's a free tier API, so the first request may take some time.

## Running locally

Requires Node 22.12+ and the API running on http://localhost:8000.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

To point at a different API URL, copy `.env.example` to `.env.local` and set `VITE_API_URL`.

Other scripts:

```bash
npm run build    # type-check and build to dist/
npm run lint     # oxlint
npm test         # unit tests (vitest)
```

## Tests

`npm test` runs the unit tests covering form validation, the add form, the table (delete confirmation, sort headers), pagination, and page-level loading/error states with the API mocked out.

## Layout

```
src/
  App.tsx                       page layout and state
  api.ts                        types and fetch wrapper
  validation.ts                 add form validation
  components/
    AddTelemetryForm.tsx
    FilterBar.tsx
    Pagination.tsx
    Spinner.tsx
    TelemetryTable.tsx
  index.css                     styles
```
