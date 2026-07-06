/**
 * new-snapshot.ts — validate a new period JSON against the snapshot schema
 * before it lands in /data. Phase-2 scaffold: run manually each Saturday.
 *
 *   npx tsx scripts/new-snapshot.ts data/2026-07-06_to_2026-07-13.json
 *
 * Exits non-zero on any error so it can gate a commit hook later.
 */
import fs from 'node:fs';
import path from 'node:path';

type Problem = { level: 'error' | 'warn'; msg: string };

function validate(file: string): Problem[] {
  const problems: Problem[] = [];
  const raw = fs.readFileSync(file, 'utf-8');
  let data: any;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return [{ level: 'error', msg: `Invalid JSON: ${(e as Error).message}` }];
  }

  // Filename must match <from>_to_<to>.json
  const base = path.basename(file, '.json');
  const nameRe = /^\d{4}-\d{2}-\d{2}_to_\d{4}-\d{2}-\d{2}$/;
  if (!nameRe.test(base)) {
    problems.push({ level: 'warn', msg: `Filename "${base}" is not <from>_to_<to> — loader still reads it, but keep the convention.` });
  }

  // Required top-level keys
  for (const key of ['period', 'summary', 'category1_calculated', 'category2_big_bids', 'category3_low_value']) {
    if (!(key in data)) problems.push({ level: 'error', msg: `Missing required key: ${key}` });
  }

  if (data.period) {
    for (const k of ['from', 'to', 'label']) {
      if (!data.period[k]) problems.push({ level: 'error', msg: `period.${k} is required` });
    }
    if (data.period.from && base.startsWith('X') === false && !base.startsWith(data.period.from)) {
      problems.push({ level: 'warn', msg: `Filename start (${base}) does not match period.from (${data.period.from}).` });
    }
  }

  // Category-1 items: value_aed required and numeric
  if (Array.isArray(data.category1_calculated)) {
    data.category1_calculated.forEach((r: any, i: number) => {
      if (typeof r.value_aed !== 'number') {
        problems.push({ level: 'error', msg: `category1_calculated[${i}] (${r.customer ?? '?'}) missing numeric value_aed` });
      }
      if (!r.item) problems.push({ level: 'warn', msg: `category1_calculated[${i}] missing item` });
      if (r.trader_price === undefined && !(r.flags?.length)) {
        problems.push({ level: 'warn', msg: `category1_calculated[${i}] has no trader_price and no flag — add "trader price not set".` });
      }
    });
    const sum = data.category1_calculated.reduce((s: number, r: any) => s + (r.value_aed || 0), 0);
    if (data.summary?.cat1_total_aed && Math.abs(sum - data.summary.cat1_total_aed) > 1) {
      problems.push({ level: 'warn', msg: `summary.cat1_total_aed (${data.summary.cat1_total_aed}) ≠ sum of items (${Math.round(sum)}).` });
    }
  }

  if (!data.summary?.disclaimer) {
    problems.push({ level: 'warn', msg: 'summary.disclaimer is empty — the dashboard shows a default, but set it explicitly.' });
  }

  return problems;
}

const file = process.argv[2];
if (!file) {
  console.error('Usage: npx tsx scripts/new-snapshot.ts <path-to-json>');
  process.exit(2);
}

const problems = validate(file);
const errors = problems.filter((p) => p.level === 'error');
const warns = problems.filter((p) => p.level === 'warn');

for (const p of problems) {
  const tag = p.level === 'error' ? '[31mERROR[0m' : '[33mwarn [0m';
  console.log(`  ${tag}  ${p.msg}`);
}

if (errors.length === 0 && warns.length === 0) {
  console.log(`[32m✓ ${path.basename(file)} is valid.[0m`);
}
console.log(`\n${errors.length} error(s), ${warns.length} warning(s).`);
process.exit(errors.length > 0 ? 1 : 0);
