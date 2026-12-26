# DocChaser

Frontend-only demo of DocChaser, a client document checklist and auto-chaser for bookkeeping firms.

This workspace uses mock state, simulated async loads, and `localStorage`. There is no backend, database, or live authentication.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo flow

1. Sign up with the prefilled firm details and enter through the magic-link preview.
2. Connect Google Drive or OneDrive, then choose a plain-English file naming rule.
3. Review checklist templates and add a client.
4. Use the Overview Dashboard, Client Detail, Outbox, and the no-login client portal.

Use **Reset Demo Data** in the sidebar or Settings to restore the sample firm.

## Scripts

- `npm run dev` — start the local app
- `npm run build` — production build
- `npm run lint` — ESLint
