import { describe, expect, it } from "vitest";
import { exerciseKey, MAX_PROGRESS_BYTES, photoFormat, progressPhotoError, toPhotoMap } from "./photos";

describe("exerciseKey", () => {
  it("should match the same exercise when case and spacing differ", () => {
    expect(exerciseKey("  Leg   PRESS ")).toBe(exerciseKey("leg press"));
  });

  it("should be empty when the name is only spaces", () => {
    expect(exerciseKey("   ")).toBe("");
  });
});

describe("photoFormat", () => {
  const ascii = (text: string) => new TextEncoder().encode(text);

  it("should recognise WebP when the file has both WebP markers", () => {
    expect(photoFormat(ascii("RIFF1234WEBPVP8 "))?.extension).toBe("webp");
  });

  it("should recognise JPEG when the file starts with the JPEG signature", () => {
    expect(photoFormat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe("jpg");
  });

  it("should reject a file when it is something else or empty", () => {
    expect(photoFormat(ascii("RIFF1234WAVEfmt "))).toBeNull();
    expect(photoFormat(ascii("<script>"))).toBeNull();
    expect(photoFormat(new Uint8Array())).toBeNull();
  });
});

describe("progressPhotoError", () => {
  it("should accept an image when it is exactly at the limit", () => {
    expect(progressPhotoError({ type: "image/png", size: MAX_PROGRESS_BYTES })).toBeNull();
  });

  it("should reject an image when it is over the limit", () => {
    expect(progressPhotoError({ type: "image/png", size: MAX_PROGRESS_BYTES + 1 })).toMatch(/over 5 MB/);
  });

  it("should say it is not a photo when a big video is picked", () => {
    expect(progressPhotoError({ type: "video/mp4", size: 50_000_000 })).toMatch(/not a video/);
  });
});

describe("toPhotoMap", () => {
  it("should find no photo when an exercise is named like an object built-in", () => {
    const photos = toPhotoMap([{ exercise_key: "squat", path: "a.jpg" }]);
    expect(photos.get("squat")).toMatch(/\/exercise-photos\/a\.jpg$/);
    expect(photos.get("constructor")).toBeUndefined();
  });
});
