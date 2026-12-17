import { describe, expect, it } from "vitest";
import { listExercises, progress, weekTotals } from "./stats";
import type { Workout } from "./workouts";

const workout = (date: string, name = "Squat", sets = [{ reps: 10, weight: 50 }]): Workout => ({
  id: date,
  date,
  exercises: [{ id: "e", name, sets }],
});

describe("weekTotals", () => {
  // 2026-12-17 is a Thursday, so its week runs from Sunday the 13th to Saturday the 19th
  it("should split workouts at Sunday when they fall on the week's edges", () => {
    const dates = ["2026-12-19", "2026-12-13", "2026-12-12", "2026-12-06", "2026-12-05"];
    const { current, previous } = weekTotals(dates.map((date) => workout(date)), "2026-12-17");
    expect(current.workouts).toBe(2);
    expect(previous.workouts).toBe(2);
  });

  it("should start a new week when today is Sunday", () => {
    const { current, previous } = weekTotals([workout("2026-12-12")], "2026-12-13");
    expect([current.workouts, previous.workouts]).toEqual([0, 1]);
  });

  it("should add up sets and volume when some sets are bodyweight", () => {
    const sets = [{ reps: 10, weight: 50 }, { reps: 8, weight: 60 }, { reps: 12, weight: 0 }];
    const { current } = weekTotals([workout("2026-12-17", "Squat", sets)], "2026-12-17");
    expect(current).toEqual({ workouts: 1, sets: 3, volume: 980 });
  });
});

describe("progress", () => {
  it("should stay between 0 and 100 when last week was empty or beaten", () => {
    expect([progress(0, 0), progress(3, 0), progress(1, 4), progress(9, 3)]).toEqual([0, 100, 25, 100]);
  });
});

describe("listExercises", () => {
  it("should list an exercise once when its name is typed differently", () => {
    const photos = new Map([["squat", "squat.webp"], ["plank", "plank.webp"]]);
    expect(listExercises([workout("2026-12-17", "Squat"), workout("2026-12-16", " squat ")], photos)).toEqual([
      { key: "squat", name: "Squat", photoUrl: "squat.webp" },
      { key: "plank", name: "plank", photoUrl: "plank.webp" },
    ]);
  });
});
