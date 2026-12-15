import { describe, expect, it } from "vitest";
import { describeWorkout, MAX_SUMMARY_LENGTH, readSummary } from "./summary";

const reply = (content: unknown) => ({ choices: [{ message: { content } }] });

describe("describeWorkout", () => {
  it("should list exercise, reps and weight when sets have weight", () => {
    expect(describeWorkout([{ name: "Squat", sets: [{ reps: 8, weight: 60 }, { reps: 6, weight: 70 }] }])).toBe(
      "Squat: 8 reps at 60 kg, 6 reps at 70 kg",
    );
  });

  it("should say bodyweight when the weight is 0", () => {
    expect(describeWorkout([{ name: "Pull-up", sets: [{ reps: 10, weight: 0 }] }])).toBe("Pull-up: 10 reps at bodyweight");
  });
});

describe("readSummary", () => {
  it("should return trimmed text when the model answered", () => {
    expect(readSummary(reply("  Great session!\n"))).toBe("Great session!");
  });

  it("should return null when the reply is empty or has the wrong shape", () => {
    for (const bad of [reply("   "), reply(null), { choices: [] }, { error: {} }, null]) {
      expect(readSummary(bad)).toBeNull();
    }
  });

  it("should cut the text when it is longer than the column allows", () => {
    expect(readSummary(reply("a".repeat(5000)))).toHaveLength(MAX_SUMMARY_LENGTH);
  });
});
