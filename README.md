# Parti

Precedent research for architecture students: search by climate, structure and material, read the plans and sections, compare projects side by side, and save them to a cited collection.

This is a front-end MVP built from the Figma prototype (BET 350 Group 40). There is no backend yet: all projects are sample data, and saved collections, compare picks and the Pro trial are kept in the browser's `localStorage`.

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`). Click **Deploy**.

`vercel.json` rewrites every path to `index.html`, so deep links such as `/p/birchline-commons` work on refresh.

## What works

| Screen (Figma frame) | Route | Interactive behaviour |
| --- | --- | --- |
| 01 Home | `/` | Search bar, popular filter chips, link to brief breakdown |
| 02 Brief breakdown | `/brief` | Edit/paste a brief and re-run the breakdown (keyword rules); suggested searches open filtered results |
| 03 Search results | `/search` | Text search, filters (synced to the URL), sort, remove filter chips, add up to 4 projects to compare |
| 04 No results | `/search?…` | Shown when filters match nothing; "quick fixes" are worked out from the data |
| 05 Project detail | `/p/:slug` | Tabs (drawings, photos, materials, site), copy APA citation, add to compare |
| 06 CAD paywall | `/p/:slug` → Download CAD | Starts a simulated Pro trial (the badge in the nav changes) |
| 07 Save to collection | `/p/:slug` → Save | Pick or create a collection, edit tags, add a note |
| 08 Compare | `/compare` | Side-by-side table, toggle difference highlighting, remove projects, save all |
| 09 Collection board | `/collections/:id` | "Saved" banner with undo, tag filters, copy all citations |
| 10–12 Export to Miro | Collection → Export to Miro | Simulated: the first export fails (expired sign-in), the retry succeeds |

**Reset demo data** in the footer clears everything back to the starting state.

## Project structure

```
src/
  data/         sample projects, collections, filter + search logic, brief parser
  state/        AppState context (compare list, collections, plan), persisted to localStorage
  components/   NavBar, Button, Chip, Badge, Checkbox, ProjectCard, Drawing, Modal, ...
  pages/        one file per screen, plus modals/
  assets/       icons, drawings and photos exported from Figma
  styles/       design tokens (colours, type styles) from the Figma file
```

## Next steps for a real backend

- Replace `src/data/projects.ts` with an API (e.g. Supabase or a headless CMS) and keep the same `Project` type.
- Move collections and the plan into user accounts (auth with university email).
- Swap `analyseBrief()` for an LLM call and add PDF text extraction.
- Wire the real Miro REST API and Google Docs export.
