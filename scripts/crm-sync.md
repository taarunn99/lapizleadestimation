# CRM Sync — ingestion flow (Phase 2, documented, not yet executed)

> Goal: make the weekly WhatsApp crawl **optional** by pushing every lead into Zoho CRM.
> Once ingestion is live, the weekly report = **CRM query + Books trader pricing only** —
> schedulable, no browser, no Saturday effort. See `PROCESS.md` §Phase 2.

## One-time setup (admin, once)

Create these custom fields on the **Leads** module (via the full Zoho CRM connector or the UI):

| Field | Type | Notes |
|-------|------|-------|
| `WhatsApp_Number` | Phone | dedupe key |
| `Estimated_Material` | Single line | e.g. "Keraflex Maxi S1 25kg" |
| `Estimated_Qty` | Single line | free text ("625 bags") |
| `Estimated_Value_AED` | Currency | qty × trader price |
| `Lead_Category` | Picklist | `Calculated` / `Big bid` / `Low value` |
| `Ad_Sourced` | Checkbox | template-opener heuristic |
| `Context_Notes` | Multi line | the verbatim `context` field |

`Lead_Source` is set to the fixed value **"WhatsApp - Tarun"** on every created record.

## Weekly ingestion (per crawled lead)

For each lead extracted from the WhatsApp crawl:

1. **Dedupe** — `ZohoCRM_searchRecords` on the Leads module by phone
   (`WhatsApp_Number` / `Phone`). Scoped connector: **zoho lead mcp**.
2. **If found** → `ZohoCRM_updateRecords` to refresh the estimate fields (never
   overwrite `Lead_Status` / owner set by a salesman).
3. **If missing** → `ZohoCRM_createRecords` with:

   ```jsonc
   {
     "Last_Name": "<customer or company>",
     "Company": "<company>",
     "WhatsApp_Number": "<phone>",
     "Estimated_Material": "<item>",
     "Estimated_Qty": "<qty>",
     "Estimated_Value_AED": <value_aed>,
     "Lead_Category": "Calculated | Big bid | Low value",
     "Ad_Sourced": true | false,
     "Context_Notes": "<context>",
     "Lead_Source": "WhatsApp - Tarun"
   }
   ```

## Pricing (unchanged from PROCESS.md)

- Price = `cf_trader_price` from **Zoho Books Dubai org 719219457** via
  `ZohoBooks_get_item` / `ZohoBooks_list_items`.
- Trader price missing/0 → selling `rate`, add flag `"trader price not set"`.
- Traders (special trader pricing) → **Alim's desk**, classify as Cat 2.

## Target end-state

```
                 ┌────────────────────┐
   (retire) ───▶ │  WhatsApp crawl     │ ── first run only, then optional
                 └─────────┬──────────┘
                           ▼  createRecords / updateRecords (dedupe by phone)
                 ┌────────────────────┐
                 │   Zoho CRM Leads    │  ◀── source of truth
                 └─────────┬──────────┘
                           ▼  COQL query, weekly (scheduled, no browser)
                 ┌────────────────────┐
                 │  Books trader price │ ── ZohoBooks_get_item
                 └─────────┬──────────┘
                           ▼  write snapshot
                 data/<from>_to_<to>.json  ──▶  git commit  ──▶  vercel --prod
```

## Read-only guardrails (carry over from the crawl playbook)

- Never type into WhatsApp compose; never send messages.
- CRM writes are **create/update only** — never delete lead records.
- Always show the disclaimer: most leads won't convert; this measures lead-flow value.
