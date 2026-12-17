import Image from "next/image";
import { DumbbellIcon } from "@/components/icons";

// Fills its parent (which must be "relative") with a photo, or a plain card when there is none
export function Cover({ url, sizes }: { url?: string; sizes: string }) {
  return (
    <div className="absolute inset-0 bg-card">
      {url ? (
        <Image src={url} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <DumbbellIcon className="absolute right-4 top-4 h-8 w-8 text-line" />
      )}
      {/* Darkens the bottom so white text stays readable on any photo */}
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent" />
    </div>
  );
}
