import { describe, expect, it } from "vitest";
import { addWorkout, buildWorkout, parseWorkouts, type DraftExercise, type Workout } from "./workouts";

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

describe("addWorkout", () => {
  it("should keep workouts newest first when an older one is added", () => {
    const make = (id: string, date: string): Workout => ({ id, date, exercises: [] });
    const list = addWorkout([make("a", "2026-12-10")], make("b", "2026-12-01"));
    expect(list.map((w) => w.id)).toEqual(["a", "b"]);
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
