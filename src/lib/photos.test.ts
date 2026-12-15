import { describe, expect, it } from "vitest";
import { exerciseKey, isJpeg, toPhotoMap } from "./photos";

describe("exerciseKey", () => {
  it("should match the same exercise when case and spacing differ", () => {
    expect(exerciseKey("  Leg   PRESS ")).toBe(exerciseKey("leg press"));
  });

  it("should be empty when the name is only spaces", () => {
    expect(exerciseKey("   ")).toBe("");
  });
});

describe("isJpeg", () => {
  it("should accept a file when it starts with the JPEG signature", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
  });

  it("should reject a file when it is something else or empty", () => {
    expect(isJpeg(new TextEncoder().encode("<script>"))).toBe(false);
    expect(isJpeg(new Uint8Array())).toBe(false);
  });
});

describe("toPhotoMap", () => {
  it("should find no photo when an exercise is named like an object built-in", () => {
    const photos = toPhotoMap([{ exercise_key: "squat", path: "a.jpg" }]);
    expect(photos.get("squat")).toMatch(/\/exercise-photos\/a\.jpg$/);
    expect(photos.get("constructor")).toBeUndefined();
  });
});
