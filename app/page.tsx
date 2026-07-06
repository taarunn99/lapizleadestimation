import { getSnapshots } from '@/lib/loader';
import Dashboard from '@/components/Dashboard';

// Static export: this runs at build time, reads /data/*.json, and passes the
// serialized snapshots to the client dashboard. No runtime server needed.
export default function Page() {
  const snapshots = getSnapshots();

  if (snapshots.length === 0) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-2xl text-ink-primary">No snapshots yet</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Drop a <code>&lt;from&gt;_to_&lt;to&gt;.json</code> file into the{' '}
          <code>/data</code> folder and rebuild. See <code>PROCESS.md</code> for the schema and the
          Saturday runbook.
        </p>
      </main>
    );
  }

  return <Dashboard snapshots={snapshots} />;
}
