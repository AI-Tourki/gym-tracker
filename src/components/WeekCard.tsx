import { formatVolume } from "@/lib/format";
import { progress, type WeekTotals } from "@/lib/stats";

export function WeekCard({ current, previous }: { current: WeekTotals; previous: WeekTotals }) {
  const stats = [
    { label: "Workouts", now: current.workouts, before: previous.workouts, format: String },
    { label: "Sets", now: current.sets, before: previous.sets, format: String },
    { label: "Lifted", now: current.volume, before: previous.volume, format: formatVolume },
  ];

  return (
    <section className="rounded-3xl bg-card p-5">
      <h2 className="text-lg">This week</h2>
      <dl className="mt-4 grid grid-cols-3 gap-4">
        {stats.map(({ label, now, before, format }) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted">{label}</dt>
            <dd>
              <span className="text-lg font-medium">{format(now)}</span>
              <span aria-hidden="true" className="mt-1 block h-2 overflow-hidden rounded-full bg-raised">
                <span className="block h-full rounded-full bg-lime" style={{ width: `${progress(now, before)}%` }} />
              </span>
              <span className="mt-2 block text-xs text-muted">Last week {format(before)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
