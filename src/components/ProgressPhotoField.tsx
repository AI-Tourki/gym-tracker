"use client";

import type { ChangeEvent } from "react";

type Props = { photo: File | null; disabled: boolean; onChange: (photo: File | null) => void };

// Only picks the file: it uploads on "Save workout", because the photo belongs to that workout
export function ProgressPhotoField({ photo, disabled, onChange }: Props) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets the user pick the same file again after removing it
    if (file) onChange(file);
  };

  return (
    <div className="flex items-center gap-3">
      <label
        className={`flex h-11 shrink-0 items-center rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium focus-within:ring-2 focus-within:ring-emerald-600 ${
          disabled ? "cursor-not-allowed text-zinc-500" : "cursor-pointer text-zinc-700 hover:bg-zinc-100"
        }`}
      >
        {photo ? "Change progress photo" : "Add progress photo"}
        <input type="file" accept="image/*" disabled={disabled} onChange={handleChange} className="sr-only" />
      </label>
      {photo ? (
        <>
          <span className="min-w-0 flex-1 truncate text-sm text-zinc-600">{photo.name}</span>
          <button
            type="button"
            aria-label="Remove progress photo"
            disabled={disabled}
            onClick={() => onChange(null)}
            className="h-11 w-11 shrink-0 rounded-lg text-zinc-500 hover:bg-zinc-200"
          >
            ✕
          </button>
        </>
      ) : (
        <span className="text-sm text-zinc-500">Optional, up to 5 MB</span>
      )}
    </div>
  );
}
