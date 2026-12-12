"use client";

import { useEffect, useState, type ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

export function PageHead({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

export function SearchBox({ value, onValue, label }: { value: string; onValue: (v: string) => void; label: string }) {
  return (
    <div className="search">
      <Icon name="search" size={18} />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onValue(e.target.value)} />
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={26} /></span>
      <h2>{title}</h2>
      {children && <div>{children}</div>}
    </div>
  );
}

export function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <Empty icon="alert" title="This did not load">
      <p>{message}</p>
      <button className="btn" onClick={retry}>Try again</button>
    </Empty>
  );
}

/** Placeholder rows, plus an explanation if the wait is long enough to need one. */
export function Loading({ rows = 6, variant = "row" }: { rows?: number; variant?: "row" | "cover" }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div aria-busy="true">
      {slow && (
        <p className="notice" role="status">
          The library server was asleep and is starting up. This can take up to half a minute, and only the first time.
        </p>
      )}
      <div className={variant === "cover" ? "covers" : "list"}>
        {Array.from({ length: rows }, (_, i) => <div key={i} className={`skeleton skeleton-${variant}`} />)}
      </div>
    </div>
  );
}
