import type { CSSProperties, ReactNode } from "react";
import { clothFor, initials } from "@/lib/cloth";

export default function PersonRow({ name, detail, children }: { name: string; detail?: string; children?: ReactNode }) {
  const { bg, fg } = clothFor(name);
  return (
    <li className="person">
      <span className="person-tile" style={{ "--c-bg": bg, "--c-fg": fg } as CSSProperties} aria-hidden="true">{initials(name)}</span>
      <div className="person-main"><strong>{name}</strong>{detail && <span>{detail}</span>}</div>
      {children}
    </li>
  );
}
