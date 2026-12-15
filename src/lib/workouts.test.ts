import { describe, expect, it } from "vitest";
import { buildWorkout, parseWorkoutRows, parseWorkouts, toDrafts, type DraftExercise } from "./workouts";

const bench: DraftExercise = { id: "e1", name: " Bench press ", sets: [{ reps: "8", weight: "60" }] };

describe("buildWorkout", () => {
  it("should convert drafts to numbers and trim names when input is valid", () => {
    const result = buildWorkout("w1", "2026-12-13", [bench]);
    expect(result).toEqual({
      ok: true,
      workout: { id: "w1", date: "2026-12-13", exercises: [{ id: "e1", name: "Bench press", sets: [{ reps: 8, weight: 60 }] }] },
    });
  });

  it("should treat empty weight as bodyweight (0) when weight is blank", () => {
    const result = buildWorkout("w1", "2026-12-13", [{ ...bench, sets: [{ reps: "10", weight: "" }] }]);
    expect(result.ok && result.workout.exercises[0].sets[0].weight).toBe(0);
  });

  it.each([
    ["empty reps", { reps: "", weight: "60" }],
    ["zero reps", { reps: "0", weight: "60" }],
    ["fractional reps", { reps: "2.5", weight: "60" }],
    ["negative weight", { reps: "8", weight: "-5" }],
  ])("should reject the workout when a set has %s", (_, set) => {
    expect(buildWorkout("w1", "2026-12-13", [{ ...bench, sets: [set] }]).ok).toBe(false);
  });

  it("should reject the workout when there are no exercises, no name or no date", () => {
    expect(buildWorkout("w1", "2026-12-13", []).ok).toBe(false);
    expect(buildWorkout("w1", "2026-12-13", [{ ...bench, name: "  " }]).ok).toBe(false);
    expect(buildWorkout("w1", "", [bench]).ok).toBe(false);
  });
});

describe("parseWorkoutRows", () => {
  it("should keep only id, date and exercises when rows have extra columns", () => {
    const row = { id: "w1", date: "2026-12-13", exercises: [], user_id: "u1", created_at: "now" };
    expect(parseWorkoutRows([row])).toEqual([{ id: "w1", date: "2026-12-13", exercises: [] }]);
  });

  it("should have a photo only when the row has a link", () => {
    const row = { id: "w1", date: "2026-12-13", exercises: [] };
    const photos = parseWorkoutRows([{ ...row, photo_url: "https://x/a.webp" }, { ...row, photo_url: null }]);
    expect(photos.map((w) => w.photoUrl)).toEqual(["https://x/a.webp", undefined]);
  });

  it("should drop rows when the jsonb exercises have the wrong shape", () => {
    const bad = { id: "w1", date: "2026-12-13", exercises: [{ id: "e1", name: "Squat", sets: [{ reps: "8" }] }] };
    expect(parseWorkoutRows([bad])).toEqual([]);
  });
});

describe("toDrafts", () => {
  it("should round-trip through buildWorkout when the workout is valid", () => {
    const built = buildWorkout("w1", "2026-12-13", [bench]);
    if (!built.ok) throw new Error(built.error);
    expect(buildWorkout("w1", "2026-12-13", toDrafts(built.workout))).toEqual(built);
  });
});

describe("buildWorkout with untrusted input", () => {
  it("should replace a non-string exercise id when a client sends one", () => {
    const sneaky = { ...bench, id: { evil: true } } as unknown as DraftExercise;
    const result = buildWorkout("w1", "2026-12-13", [sneaky]);
    expect(result.ok && typeof result.workout.exercises[0].id).toBe("string");
  });
});

describe("parseWorkouts", () => {
  it("should return an empty list when nothing is stored", () => {
    expect(parseWorkouts(null)).toEqual([]);
  });

  it("should return null when stored data is not valid JSON or not a list", () => {
    expect(parseWorkouts("{oops")).toBeNull();
    expect(parseWorkouts('{"a":1}')).toBeNull();
  });

  it("should drop malformed entries when the list is partly valid", () => {
    const good = { id: "w1", date: "2026-12-13", exercises: [] };
    expect(parseWorkouts(JSON.stringify([good, { id: 5 }]))).toEqual([good]);
  });
});
