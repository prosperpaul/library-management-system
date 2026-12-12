import { clothFor, hash } from "@/lib/cloth";
import type { CSSProperties } from "react";

/** A jacket drawn from the title, so every book has one and none has to download. */
export default function Cover({ title, author }: { title: string; author?: string }) {
  const { bg, fg, alt } = clothFor(title);
  const style = { "--c-bg": bg, "--c-fg": fg, "--c-alt": alt } as CSSProperties;
  return (
    <span className={`cover cover-${(hash(title) >>> 8) % 4} ${title.length > 26 ? "cover-long" : ""}`} style={style} aria-hidden="true">
      <span className="cover-title">{title}</span>
      {author && <span className="cover-author">{author}</span>}
    </span>
  );
}
