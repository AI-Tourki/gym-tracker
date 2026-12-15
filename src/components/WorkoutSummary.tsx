export type SummaryState = { status: "writing" } | { status: "failed" } | { status: "done"; text: string };

type Props = { saved?: string; state?: SummaryState; onRetry: () => void };

// saved comes from the database; state covers a summary requested since the page loaded
export function WorkoutSummary({ saved, state, onRetry }: Props) {
  const text = saved ?? (state?.status === "done" ? state.text : undefined);
  if (!text && !state) return null;

  return (
    <div role="status" className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">
      {text ? (
        <p className="whitespace-pre-line">{text}</p>
      ) : state?.status === "writing" ? (
        <p>Writing your summary…</p>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <p>Your workout is saved, but the summary couldn&apos;t be written.</p>
          <button
            type="button"
            onClick={onRetry}
            className="h-11 shrink-0 rounded-lg px-3 font-medium text-emerald-800 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
