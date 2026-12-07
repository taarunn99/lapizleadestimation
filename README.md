<p align="center"><img src=".github/banner.svg" alt="Lead revenue tracker. Weekly lead snapshots, valued as pipeline." width="100%"/></p>

<p align="center">
  <a href="https://tarunshukla.com/work/lead-revenue-dashboard"><img src="https://img.shields.io/badge/Case_study-tarunshukla.com-0b2147?style=for-the-badge" alt="Case study"/></a>
  <img src="https://img.shields.io/badge/Next.js-static_export-000000?style=for-the-badge&logo=nextdotjs" alt="Next.js static export"/>
</p>

# Lead revenue tracker

A premium internal dashboard that turns each weekly WhatsApp lead snapshot into a clear,
graphical revenue-pipeline view. **Pipeline is valued at Zoho Books trader price: it measures
lead-flow value, not booked revenue.** UAE B2B construction chemicals.

- **Stack:** Next.js 14 (App Router, static export) · TypeScript · Tailwind · Recharts. No database,
  no auth. Data = append-only JSON snapshots in [`/data`](./data), one per period.
- **Design:** dark premium theme, copper/amber accent, Inter + Fraunces. Fully responsive.

## Why it exists

Leads arrived on WhatsApp and lived in chat history. Nobody could say what the week's enquiries were worth, or whether last month was better. This dashboard turns each weekly snapshot into one pipeline view, so sales and management look at the same number.

| | |
|---|---|
| Verified leads tracked | **316**, Nov 2025 to Jul 2026 |
| Unique named companies | **264** |
| Qualified pipeline at trader price | **AED 2.27M** |

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out  (must pass clean before deploy)
npm start          # serve the built ./out locally
```

## Saturday runbook (5 lines)

1. Run the weekly crawl + pricing per [`PROCESS.md`](./PROCESS.md) (the persistent playbook).
2. Save the new snapshot as `data/<from>_to_<to>.json` (schema = the existing seed file).
3. Validate it: `npm run validate-snapshot data/<from>_to_<to>.json`.
4. Commit: `git add -A && git commit -m "snapshot: <from> to <to>"`.
5. Deploy: `vercel --prod`: the new month appears in the period selector automatically.

## Deploy (first time)

```bash
# 1. Push to GitHub
git init
git add -A
git commit -m "Lapiz lead-revenue dashboard v1"
git branch -M main
git remote add origin git@github.com:<you>/lead-revenue-tracker.git
git push -u origin main

# 2. Connect to Vercel: either import the GitHub repo at vercel.com/new,
#    or link + deploy from the CLI:
npx vercel            # link the project (first run, follow prompts)
npx vercel --prod     # production deploy
```

Vercel auto-detects Next.js; `output: 'export'` in `next.config.mjs` produces a fully static
site (`./out`). No environment variables required for v1.

## Data model

Each snapshot is one JSON file. Canonical schema = [`lib/types.ts`](./lib/types.ts); the seed file
[`data/2026-06-06_to_2026-07-06.json`](./data/2026-06-06_to_2026-07-06.json) is the reference.
The loader ([`lib/loader.ts`](./lib/loader.ts)) reads **all** files in `/data` at build time and
sorts by period: so the full weekly history renders with no code changes. Optional Phase-2 fields
(`ad_sourced`, `crm_lead_id`, `closed_value_aed`) are tolerated when absent.

## Categories (Tarun's rules: do not change without his say)

1. **Calculated**: material + qty explicit/derivable. Value = qty × trader price.
2. **Big bids**: large but unquantifiable (tenders, BOQs, trader onboardings, export).
3. **Low value**: small/vague. Listing mandatory, estimating optional.
   Leads with no customer reply are **excluded** (listed, not categorised).

## Phase 2 (scaffolded, not wired)

- [`scripts/crm-sync.md`](./scripts/crm-sync.md): Zoho CRM ingestion flow (dedupe to create/update).
- [`scripts/new-snapshot.ts`](./scripts/new-snapshot.ts): validates a new period JSON.

Once CRM ingestion is live, the weekly report becomes **CRM query + Books pricing only** , 
schedulable, no browser. See `PROCESS.md` §Phase 2.

---

Built by [Tarun Shukla](https://tarunshukla.com) · [GitHub](https://github.com/taarunn99) · [LinkedIn](https://www.linkedin.com/in/tarun-shukla-941054329/)
