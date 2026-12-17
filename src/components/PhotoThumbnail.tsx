import Image from "next/image";

// Thumbnail that opens the full photo in a new tab
export function PhotoThumbnail({ url, name }: { url: string; name: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
    >
      <Image src={url} alt={`${name} (open full photo)`} width={56} height={56} className="h-14 w-14 rounded-2xl object-cover" />
    </a>
  );
}
