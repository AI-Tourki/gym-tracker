export const PHOTO_BUCKET = "exercise-photos";
export const PROGRESS_BUCKET = "progress-photos";
// The photo the user picks; the browser shrinks it before upload
export const MAX_ORIGINAL_BYTES = 7 * 1024 * 1024;
export const MAX_PROGRESS_BYTES = 5 * 1024 * 1024;
// The shrunk photo we upload: below Next's 1 MB Server Action limit, leaving room for the rest of the request
export const MAX_PHOTO_BYTES = 900_000;

// exercise key -> photo URL. A Map, because names are user input and "constructor" breaks plain objects
export type PhotoMap = ReadonlyMap<string, string>;

// "Leg  Press " and "leg press" are the same exercise
export function exerciseKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

// Checks the file's first bytes: the name and type sent by a client can be faked
export function photoFormat(bytes: Uint8Array): { extension: string; contentType: string } | null {
  const text = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  // WebP is "RIFF", 4 bytes of file size, then "WEBP"; RIFF alone could be a WAV or AVI file
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return { extension: "webp", contentType: "image/webp" };
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { extension: "jpg", contentType: "image/jpeg" };
  return null;
}

// Why the picked file can't be a progress photo, or null when it's fine
export function progressPhotoError(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "Please choose a photo, not a video or other file.";
  if (file.size > MAX_PROGRESS_BYTES) return "That photo is over 5 MB. Please pick a smaller one.";
  return null;
}

export function publicPhotoUrl(bucket: string, path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

export function toPhotoMap(rows: { exercise_key: string; path: string }[]): PhotoMap {
  return new Map(rows.map((row) => [row.exercise_key, publicPhotoUrl(PHOTO_BUCKET, row.path)]));
}
