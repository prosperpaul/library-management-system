"use client";

import { useState, type KeyboardEvent } from "react";
import { matches } from "@/lib/books";

export interface Option { id: string; label: string; detail?: string }

export default function SearchSelect({ id, label, options, value, onChange, placeholder, loading }: {
  id: string; label: string; options: Option[]; value: string; onChange: (id: string) => void;
  placeholder: string; loading?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const selected = options.find((o) => o.id === value);
  const found = options.filter((o) => matches(query, o.label, o.detail));
  const listId = `${id}-list`;

  const pick = (o: Option) => { onChange(o.id); setOpen(false); setQuery(""); };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setCursor((c) => Math.max(0, Math.min(found.length - 1, c + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (found[cursor]) pick(found[cursor]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault(); // close the list, not the dialog around it
      setOpen(false);
    }
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="combo">
        <input id={id} className="input" role="combobox" autoComplete="off"
          aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={open && found[cursor] ? `${id}-${found[cursor].id}` : undefined}
          disabled={loading} placeholder={loading ? "Loading…" : placeholder}
          value={open ? query : selected?.label ?? ""}
          onChange={(e) => { setQuery(e.target.value); setCursor(0); setOpen(true); }}
          onFocus={() => { setOpen(true); setQuery(""); setCursor(0); }}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown} />
        {open && (
          <ul className="combo-list" role="listbox" id={listId} aria-label={label}>
            {found.length === 0 && <li className="combo-empty">No match</li>}
            {found.map((o, i) => (
              <li key={o.id} id={`${id}-${o.id}`} role="option" aria-selected={o.id === value}
                className={i === cursor ? "combo-option is-cursor" : "combo-option"}
                ref={i === cursor ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined}
                onMouseDown={(e) => { e.preventDefault(); pick(o); }}>
                <span>{o.label}</span>{o.detail && <small>{o.detail}</small>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
