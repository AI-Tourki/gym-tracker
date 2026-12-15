import { MAX_PHOTO_BYTES } from "@/lib/photos";

const MAX_SIDE = 1200;

// Browser only. Redraws the photo as a small WebP (or JPEG), which also drops hidden data such as GPS location.
// Throws when the browser can't open the file (for example HEIC outside Safari).
export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    // JPEG has no transparency: without this, transparent PNGs turn black
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const type of ["image/webp", "image/jpeg"]) {
      for (const quality of [0.8, 0.6, 0.4]) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
        // Browsers that can't create WebP silently return a PNG instead: move on to JPEG
        if (blob?.type !== type) break;
        if (blob.size <= MAX_PHOTO_BYTES) return blob;
      }
    }
    throw new Error("Photo is still too large after shrinking");
  } finally {
    bitmap.close();
  }
}
