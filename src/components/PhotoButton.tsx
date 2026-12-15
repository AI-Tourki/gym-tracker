"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { uploadExercisePhoto } from "@/app/actions";
import { ExercisePhoto } from "@/components/ExercisePhoto";
import { exerciseKey, MAX_ORIGINAL_BYTES, type PhotoMap } from "@/lib/photos";
import { shrinkPhoto } from "@/lib/shrinkPhoto";

// Uploads right away (not on "Save workout"): the photo belongs to the exercise, not to one workout
export function PhotoButton({ name, photos }: { name: string; photos: PhotoMap }) {
  const [error, setError] = useState("");
  const [isUploading, startUpload] = useTransition();
  const key = exerciseKey(name);
  const url = photos.get(key);
  const disabled = !key || isUploading;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets the user pick the same file again after an error
    if (!file) return;
    if (file.size > MAX_ORIGINAL_BYTES) return setError("That photo is over 7 MB. Pick a smaller one.");
    setError("");

    startUpload(async () => {
      let photo: Blob;
      try {
        photo = await shrinkPhoto(file);
      } catch (shrinkError) {
        // A bad file is the user's mistake, not an app error: console.error would open Next's dev overlay
        console.warn("Photo rejected:", shrinkError);
        return setError("Couldn't open that photo. Try a JPG or PNG.");
      }
      try {
        const formData = new FormData();
        formData.set("name", name);
        formData.set("photo", photo, "photo.jpg");
        const result = await uploadExercisePhoto(formData);
        if (result.error) setError(result.error);
      } catch (uploadError) {
        console.error(uploadError);
        setError("Couldn't reach the server. Check your connection.");
      }
    });
  };

  return (
    <div className="mt-3">
      <div className="flex items-center gap-3">
        {url && <ExercisePhoto url={url} name={name.trim()} />}
        <label
          className={`flex h-11 items-center rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium focus-within:ring-2 focus-within:ring-emerald-600 ${
            disabled ? "cursor-not-allowed text-zinc-500" : "cursor-pointer text-zinc-700 hover:bg-zinc-100"
          }`}
        >
          {isUploading ? "Uploading…" : url ? "Change photo" : "Add photo"}
          <input type="file" accept="image/*" disabled={disabled} onChange={handleChange} className="sr-only" />
        </label>
        {!key && <span className="text-sm text-zinc-500">Name the exercise first</span>}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
