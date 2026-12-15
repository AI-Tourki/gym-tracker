// Browser only. Calls the edge function directly: a Server Action would hold up saving and deleting
// while the AI writes, because React runs a page's actions one at a time.
export async function requestSummary(workoutId: string): Promise<string> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/workout-summary`, {
    method: "POST",
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ id: workoutId }),
    signal: AbortSignal.timeout(50_000),
  });
  const body: { summary?: unknown; error?: unknown } = await response.json();
  if (!response.ok || typeof body.summary !== "string") throw new Error(`Summary failed: ${body.error}`);
  return body.summary;
}
