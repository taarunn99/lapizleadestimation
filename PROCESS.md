# Lapiz Blue — Weekly Lead Revenue Report: PROCESS PLAYBOOK

> This file is the persistent memory of the system. Any Claude model (Fable, Opus 4.8, later)
> must read this file first, then execute the run. Tarun triggers it every Saturday with
> "run the weekly lead report" while WhatsApp Web is open in Chrome with the Claude extension.

## What this system does
Tarun is the lead distributor at Lapiz Blue (UAE construction chemicals, B2B). Inbound leads
arrive on WhatsApp Business and are labeled **"Lead"** (label id 13). Weekly, we:
1. Crawl all Lead-labeled chats for the period (WhatsApp internal store — NOT UI clicking)
2. Extract customer / material / qty / salesman / context per chat
3. Price materials at **Zoho Books trader price** (`cf_trader_price`), Dubai org `719219457`
4. Classify into 3 categories (below), verify status against Zoho CRM (scoped "zoho lead mcp")
5. Append a JSON snapshot to `data/`, redeploy the Vercel dashboard

## The 3 categories (Tarun's rules — do not change without his say)
1. **Calculated** — material + qty are explicit or derivable by coverage. Value = qty × trader price.
   Small-but-clear leads may sit here too. Supply+apply with SN belongs here ONLY if value is known.
2. **Big bids** — clearly large projects but unquantifiable (image/voice BOQs, tenders, traders
   onboarded, export inquiries). Keep FULL project context. Sixty Newton supply+apply leads with
   unknown pricing go here (never Cat 3).
3. **Low value** — small or vague leads. Estimating them is optional; listing them is mandatory.
Leads with **no customer reply** are excluded (listed under `excluded`).

## Pricing rules
- Price = `cf_trader_price` (middle/negotiable price). NOT selling rate, NOT special trader price.
- Trader price missing/0 → use selling `rate`, add flag "trader price not set".
- Rate ≤ 1 AED → placeholder; flag and ask Tarun.
- Item not in Books → flag "not stocked; alternates offered", understate rather than guess.
- Coverage assumptions (tile adhesive): large-format (≥120cm) 5 kg/m²; 60x60 4 kg/m²; bags = kg/25.
- Special context prices from Tarun override Books (e.g. OYH silicone 330ml = 9 AED/bottle).

## WhatsApp crawl — the fast method (DO NOT click chats one by one)
WhatsApp Web exposes its store via `window.require('WAWebCollections')`. Verified working 2026-07.
Steps (via claude-in-chrome javascript_tool on the web.whatsapp.com tab):
1. `C = window.require('WAWebCollections')` → `C.Label.getModelsArray()` → find label name "Lead" (id 13)
2. Chat ids: `label.labelItemCollection.getModelsArray().filter(parentType==='Chat')`
3. Filter chats by `ch.t >= cutoffEpoch` (period start, Asia/Dubai)
4. Per chat: `await window.require('WAWebCmd').Cmd.openChatAt({chat: ch})` (NOTE: object arg!),
   sleep ~600ms, then loop `await window.require('WAWebChatLoadMessages').loadEarlierMsgs(ch)`
   until oldest msg ≤ cutoff (guard ≤6 iterations)
5. Extract `ch.msgs.getModelsArray()` filtered t ≥ cutoff: `{t, fromMe, type, body|caption|filename}`
6. Run as fire-and-poll: launch async job writing to `window.__crawl`, poll status every 10s.
   ~39 chats ≈ 40 seconds total.
7. Sanitize output before returning through the extension (its DLP blocks raw URLs/base64):
   replace URLs with [link], base64 bodies with [image], vCards with [contact: name],
   strip `? & =` characters. Pull results chat-by-chat (~1.5KB tool-output cap).
- READ ONLY. Never type into compose, never send messages.
- Media/voice-only inquiries → collect and ask Tarun in ONE consolidated table:
  columns = date, number, name/company, what we have, what we need.

## Zoho connectors
- **zoho lead mcp** (scoped): ZohoCRM_getRecords/searchRecords (Leads), ZohoBooks_list_items /
  list_organizations / get_item. Orgs: Dubai (Zoho One) **719219457** = pricing source;
  Abu Dhabi (Premium) 791250515.
- CRM status: match by phone/company via searchRecords; `Lead_Status` + `converted` flag →
  closed/open/lost. Default "open/unverified". Disclaimer always shown: most leads won't convert;
  this measures lead-flow value, not booked revenue.
- Traders are handled by Alim (special trader pricing) — trader onboardings go to Cat 2.

## Salesman map (routing context)
Rafi = Abu Dhabi · Zeeshan = Sharjah/RAK · Adnan, Alim (traders), Vanessa (counter/small),
Gulam, Abeera, Mayur (AkzoNobel/paints), Mudassir (Fila/buss), Rehan (SHJ), Saeed ·
Salim = Sixty Newton (application scope).

## Dashboard / repo
- Repo `lead-revenue-tracker` → Vercel. Static Next.js (or plain HTML) reading `data/*.json`.
- One JSON per period, append-only = full history. Schema: see `data/2026-06-06_to_2026-07-06.json`.
- Weekly run adds `data/<from>_to_<to>.json` + commit + `vercel --prod`.
- Every lead keeps a `context` field — nuance matters more than the number (Tarun's requirement).

## Weekly Saturday runbook
1. Tarun opens WhatsApp Web (Chrome + Claude extension), says "run the weekly lead report"
2. Crawl period = last 7 days (or since last snapshot's `to` date)
3. Extract → consolidated questions table for Tarun (one message, not drip)
4. Price via zoho lead mcp Books tools → classify per rules above
5. Write snapshot JSON → update dashboard → deploy → share link
6. (Roadmap) Write material/qty/est-value back to CRM lead custom fields so the crawl
   eventually becomes optional and a scheduled task can run without the browser.

## Ad attribution heuristic
Click-to-WhatsApp ad leads open with a template message. Current known templates:
- "Hello! I'm interested in your construction materials and solutions."
- "Hi, I'm looking for my construction needs"
First customer message matches template → `ad_sourced: true`, else organic. (~50% of Jun-Jul leads.)

## ROI model (defaults, editable in dashboard)
- Monthly ad budget: AED 5,000 · Blended gross margin at trader price: ~13% (Books purchase vs trader)
- CPL = budget / leads · Pipeline ROAS = Cat1 total / budget
- Breakeven conversion = budget / (Cat1 total × margin)  [Jun–Jul: 12.8%]
- Scale rule: go 2× for one measured month only after ad tracking + follow-up SLA are fixed;
  go 3× only if CPL ≤ 150 AED and pipeline/dirham ≥ 30× at 2×. Expect 70–85% efficiency per step.
- Known conversion leak: salesman follow-up failures (documented Jun 8 urgent Fosroc lead). Track
  time-to-first-salesman-response as a KPI before adding budget.

## Phase 2 — CRM as source of truth (target state)
Crawl → push each lead to Zoho CRM (dedupe by phone via searchRecords, then createRecords) with:
WhatsApp_Number, Estimated_Material, Estimated_Qty, Estimated_Value_AED, Lead_Category,
Ad_Sourced, Context_Notes, Lead_Source="WhatsApp - Tarun". Once ingestion is live, the weekly
report = CRM query + Books trader pricing only — schedulable, no browser, no Saturday effort.
Custom fields must be created in CRM Leads module once (admin, via full Zoho CRM connector or UI).
