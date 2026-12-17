import Link from "next/link";
import { BackIcon } from "@/components/icons";

export function BackHeader({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <div className="mb-4 grid grid-cols-[3rem_1fr_3rem] items-center">
      <Link
        href={href}
        aria-label={label}
        className="-ml-3 flex h-12 w-12 items-center justify-center rounded-full hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime"
      >
        <BackIcon />
      </Link>
      <h1 className="text-center text-xl font-medium">{title}</h1>
    </div>
  );
}
