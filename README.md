# Satellite Telemetry Dashboard

React dashboard for viewing, filtering, adding and deleting satellite telemetry. It talks to the Satellite Telemetry API (separate repo).

## Running locally

Needs Node 20+ and the API running on http://localhost:8000.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

To point at a different API, copy `.env.example` to `.env.local` and set `VITE_API_URL`.

Other scripts:

```bash
npm run build    # type-check and build to dist/
npm run lint     # oxlint
npm test         # unit tests (vitest)
```

## How to test it

`npm test` runs the unit tests: form validation, the add form, the table (delete confirmation, sort headers), pagination, and the page-level loading/error states with the API mocked out.

To try it by hand, with the API and dashboard both running:

1. Submit the empty form. Every required field shows an error and nothing is sent.
2. Add an entry. It appears in the table and the form clears.
3. Type a satellite ID or pick a status to filter the table.
4. Delete an entry. It asks first, then the row disappears.
5. Click a column header to sort, and use Previous/Next to page through.

## Layout

```
src/
  App.tsx                       page layout and all the state
  api.ts                        types and fetch calls
  validation.ts                 add form rules
  components/
    AddTelemetryForm.tsx
    FilterBar.tsx
    Pagination.tsx
    Spinner.tsx
    TelemetryTable.tsx
  index.css                     all styles
```

## Approach

Built with React and TypeScript using local component state (`useState`) and a small `fetch` wrapper in `src/api.ts`, since the dashboard only manages a single telemetry list and filter state. Filtering is delegated to the API with a short debounce on the Satellite ID input, Sorting (Timestamp, Altitude, Velocity) and pagination also happen on the API, since sorting only the loaded page would give the wrong order.

## Assumptions

- Timestamps are entered and shown in UTC, which is the usual convention for ground operations and matches what the API stores.
- Filtering happens on the server: the filters are sent as query params, so the table always reflects the API's own matching rules.
- Pages are 20 rows. Changing a filter or the sort goes back to page 1.
- After adding or deleting, the table reloads from the API instead of patching the list locally. It's one extra request, but the table can't drift from what's stored.
- The form checks the same rules as the API (required fields, satellite ID format, positive numbers) before sending. The API still validates everything, and its error is shown if it rejects something.
