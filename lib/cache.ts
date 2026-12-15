// A small stale-while-revalidate cache. Pages draw at once from the last known
// copy and refresh in the background, so moving around never waits on the server.
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Account, Attendant, Author, Book, MyLoans, Student } from "@/lib/types";

interface Resources {
  books: Book[]; students: Student[]; authors: Author[]; attendants: Attendant[];
  mine: MyLoans; users: Account[];
}
export type Key = keyof Resources;
interface Entry { data?: unknown; error?: string; at: number }

const PREFIX = "lib-cache:";
const FRESH_MS = 30_000;
const EMPTY: Entry = { at: 0 };

const entries = new Map<Key, Entry>();
const inflight = new Map<Key, Promise<void>>();
const listeners = new Set<() => void>();

const PAGE = 100; // the most the server returns at once
async function loadBooks(): Promise<Book[]> {
  const first = await api.get(`/books?limit=${PAGE}&page=1`);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) =>
      api.get(`/books?limit=${PAGE}&page=${i + 2}`)),
  );
  return [first, ...rest].flatMap((p) => p.books);
}

const loaders: { [K in Key]: () => Promise<Resources[K]> } = {
  books: loadBooks,
  students: () => api.get("/students"),
  authors: () => api.get("/authors"),
  attendants: () => api.get("/attendants"),
  mine: () => api.get("/books/mine"),
  users: () => api.get("/users"),
};

function getEntry(key: Key): Entry {
  let entry = entries.get(key);
  if (!entry) {
    entry = EMPTY;
    try {
      const saved = localStorage.getItem(PREFIX + key);
      if (saved) entry = { data: JSON.parse(saved), at: 0 };
    } catch { /* no saved copy */ }
    entries.set(key, entry);
  }
  return entry;
}

function setEntry(key: Key, entry: Entry) {
  entries.set(key, entry);
  if (entry.data !== undefined) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(entry.data)); } catch { /* storage full */ }
  }
  listeners.forEach((l) => l());
}

export function refresh(key: Key): Promise<void> {
  const running = inflight.get(key);
  if (running) return running;
  // A response counts only while it is still the current request for its key:
  // signing out or changing the data locally makes an older one stale.
  const isCurrent = () => inflight.get(key) === run;
  const run: Promise<void> = loaders[key]()
    .then((data) => { if (isCurrent()) setEntry(key, { data, at: Date.now() }); })
    .catch((e) => {
      if (isCurrent()) setEntry(key, { ...getEntry(key), error: errorMessage(e, "Could not load this.") });
    })
    .finally(() => { if (isCurrent()) inflight.delete(key); });
  inflight.set(key, run);
  return run;
}

/** Change the local copy now, then confirm it with the server. */
export function mutate<K extends Key>(key: K, change: (data: Resources[K]) => Resources[K]) {
  const entry = getEntry(key);
  if (entry.data !== undefined) setEntry(key, { data: change(entry.data as Resources[K]), at: entry.at });
  inflight.delete(key); // a request already under way may predate the change
  return refresh(key);
}

/** Start loading the given sections, so each one opens without a wait. */
export function prefetch(keys: Key[]) {
  keys.forEach((key) => {
    if (Date.now() - getEntry(key).at > FRESH_MS) refresh(key);
  });
}

export function clearCache() {
  entries.clear();
  inflight.clear();
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch { /* storage blocked */ }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useResource<K extends Key>(key: K) {
  const entry = useSyncExternalStore(subscribe, () => getEntry(key), () => EMPTY);

  useEffect(() => {
    if (Date.now() - getEntry(key).at > FRESH_MS) refresh(key);
  }, [key]);

  const retry = useCallback(() => {
    setEntry(key, { ...getEntry(key), error: undefined });
    refresh(key);
  }, [key]);

  const data = entry.data as Resources[K] | undefined;
  return {
    data: data ?? ([] as unknown as Resources[K]),
    loading: data === undefined && !entry.error,
    // With a saved copy on screen a failed background refresh is not worth an error page.
    error: data === undefined ? entry.error : undefined,
    retry,
  };
}
