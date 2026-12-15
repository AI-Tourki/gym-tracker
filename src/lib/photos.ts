export const PHOTO_BUCKET = "exercise-photos";
// The photo the user picks; the browser shrinks it before upload
export const MAX_ORIGINAL_BYTES = 7 * 1024 * 1024;
// The shrunk photo we upload: below Next's 1 MB Server Action limit, leaving room for the rest of the request
export const MAX_PHOTO_BYTES = 900_000;

// exercise key -> photo URL. A Map, because names are user input and "constructor" breaks plain objects
export type PhotoMap = ReadonlyMap<string, string>;

// "Leg  Press " and "leg press" are the same exercise
export function exerciseKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

// Checks the file's first bytes: the name and type sent by a client can be faked
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export function toPhotoMap(rows: { exercise_key: string; path: string }[]): PhotoMap {
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}`;
  return new Map(rows.map((row) => [row.exercise_key, `${base}/${row.path}`]));
}
