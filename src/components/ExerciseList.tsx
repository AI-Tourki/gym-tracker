import { PhotoThumbnail } from "@/components/PhotoThumbnail";
import { formatSet } from "@/lib/format";
import { exerciseKey, type PhotoMap } from "@/lib/photos";
import type { Exercise } from "@/lib/workouts";

export function ExerciseList({ exercises, photos }: { exercises: Exercise[]; photos: PhotoMap }) {
  return (
    <ul className="space-y-3">
      {exercises.map((exercise) => {
        const url = photos.get(exerciseKey(exercise.name));
        return (
          <li key={exercise.id} className="flex items-center gap-3">
            {url && <PhotoThumbnail url={url} name={exercise.name} />}
            <div className="min-w-0">
              <p className="break-words font-medium">{exercise.name}</p>
              <p className="text-muted">{exercise.sets.map(formatSet).join(", ")}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
