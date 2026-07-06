import fs from 'node:fs';
import path from 'node:path';
import type { Snapshot } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Build-time loader. Reads every /data/*.json snapshot, validates the essential
// shape, sorts chronologically by period.from. Runs on the server at build time
// only (Next.js static export) — never shipped to the browser.
// ─────────────────────────────────────────────────────────────────────────────

const DATA_DIR = path.join(process.cwd(), 'data');

function isSnapshotShape(obj: unknown): obj is Snapshot {
  if (!obj || typeof obj !== 'object') return false;
  const s = obj as Record<string, unknown>;
  return (
    typeof s.period === 'object' &&
    s.period !== null &&
    typeof s.summary === 'object' &&
    s.summary !== null &&
    Array.isArray(s.category1_calculated) &&
    Array.isArray(s.category2_big_bids) &&
    Array.isArray(s.category3_low_value)
  );
}

/** All snapshots, oldest → newest. Full append-only history. */
export function getSnapshots(): Snapshot[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
  } catch {
    return [];
  }

  const snapshots: Snapshot[] = [];
  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf-8');
      const parsed = JSON.parse(raw);
      if (!isSnapshotShape(parsed)) {
        console.warn(`[loader] Skipping ${file}: not a valid snapshot shape`);
        continue;
      }
      // Tolerate missing optional arrays so old/partial snapshots still render.
      parsed.excluded = Array.isArray(parsed.excluded) ? parsed.excluded : [];
      parsed._slug = file.replace(/\.json$/, '');
      snapshots.push(parsed);
    } catch (err) {
      console.warn(`[loader] Skipping ${file}: ${(err as Error).message}`);
    }
  }

  snapshots.sort((a, b) => a.period.from.localeCompare(b.period.from));
  return snapshots;
}

/** Most recent snapshot, or null if /data is empty. */
export function getLatest(): Snapshot | null {
  const all = getSnapshots();
  return all.length ? all[all.length - 1] : null;
}
