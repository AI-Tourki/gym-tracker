import { withSupabase } from "@supabase/server";
import { describeWorkout, INSTRUCTIONS, readSummary } from "./summary.ts";

// Tried in order when one is busy or gone. Keep every entry ":free": a paid model here would cost money.
const MODELS = ["meta/muse-ember-1.1:free", "google/gemma-4-31b-it:free", "z-ai/glm-5.3:free"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fail = (status: number, error: string) => Response.json({ error }, { status });

async function askModel(key: string, workout: string): Promise<string | null> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      models: MODELS,
      messages: [
        { role: "system", content: INSTRUCTIONS },
        { role: "user", content: workout },
      ],
      // Thinking counts against max_tokens, so keep it low and leave room for the answer
      reasoning: { effort: "low", exclude: true },
      max_tokens: 1500,
    }),
    signal: AbortSignal.timeout(40_000),
  });
  if (!response.ok) {
    console.error("OpenRouter failed:", response.status, (await response.text()).slice(0, 300));
    return null;
  }
  return readSummary(await response.json());
}

// Takes a workout id, not its text, so callers can't use our key to ask the model anything they like.
// Only for signed-in users, and only for their own workouts.
Deno.serve(
  withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") return fail(405, "Use POST.");
    const body = await req.json().catch(() => null);
    const id = body?.id;
    if (typeof id !== "string" || !UUID.test(id)) return fail(400, "Unknown workout.");

    // The owner filter matters for admins: RLS lets them read other people's workouts
    const { data: workout, error } = await ctx.supabase
      .from("workouts")
      .select("exercises, summary")
      .eq("id", id)
      .eq("user_id", ctx.userClaims!.id)
      .maybeSingle();
    if (error) {
      console.error("Reading workout failed:", error.message);
      return fail(500, "Couldn't read the workout.");
    }
    if (!workout) return fail(404, "Unknown workout.");
    // One summary per workout: repeated calls must not use up the daily free requests
    if (workout.summary) return Response.json({ summary: workout.summary });

    const key = Deno.env.get("OPENROUTER_API_KEY");
    if (!key) {
      console.error("OPENROUTER_API_KEY is not set in Edge Functions > Secrets");
      return fail(503, "Summaries aren't set up yet.");
    }

    try {
      const summary = await askModel(key, describeWorkout(workout.exercises));
      if (!summary) return fail(502, "The AI didn't answer.");

      // Users may not write summaries themselves, so this needs the admin client
      const saved = await ctx.supabaseAdmin.from("workouts").update({ summary }).eq("id", id);
      if (saved.error) {
        console.error("Saving summary failed:", saved.error.message);
        return fail(500, "Couldn't save the summary.");
      }
      return Response.json({ summary });
    } catch (error) {
      console.error("Summary failed:", error instanceof Error ? error.message : error);
      return fail(502, "The AI didn't answer.");
    }
  }),
);
