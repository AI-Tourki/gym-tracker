export const Loading = () => <div aria-busy="true" className="h-96 animate-pulse rounded-3xl bg-card" />;

export const LoadError = () => (
  <p role="alert" className="rounded-3xl bg-card p-6 text-red-400">
    Couldn&apos;t load workouts. Refresh to try again.
  </p>
);
