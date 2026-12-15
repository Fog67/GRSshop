import Link from "next/link";
import { ArrowIcon } from "./icons";

export function SectionHeading({ eyebrow, title, href }: { eyebrow?: string; title: string; href?: string }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4 border-b border-black/15 pb-4 sm:mb-9">
      <div>
        {eyebrow && <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">{eyebrow}</p>}
        <h2 className="text-xl font-semibold uppercase tracking-[-0.025em] sm:text-2xl">{title}</h2>
      </div>
      {href && <Link href={href} className="group flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-wide">Смотреть все <ArrowIcon className="size-4 transition-transform group-hover:translate-x-1" /></Link>}
    </div>
  );
}
