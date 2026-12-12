// Helpers that match the backend's Book shape:
//   { status: "IN" | "OUT", authors: [{ _id, name }], borrowedBy, returnDate, ... }
import type { Book } from "@/lib/types";

export type BookState = "in" | "out" | "soon" | "late";

/** Whole days from today until the due date; negative once it has passed. */
export function daysLeft(book: Book): number | null {
  if (!book.returnDate) return null;
  // Due dates are stored as midnight UTC, so read the calendar date, not the instant.
  const [y, m, d] = book.returnDate.slice(0, 10).split("-").map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

export function bookState(book: Book): BookState {
  if (book.status !== "OUT") return "in";
  const days = daysLeft(book);
  if (days === null) return "out";
  return days < 0 ? "late" : days <= 3 ? "soon" : "out";
}

export const STATE_LABEL: Record<BookState, string> = {
  in: "On shelf", out: "On loan", soon: "Due soon", late: "Overdue",
};

export function dueText(book: Book): string {
  const days = daysLeft(book);
  if (days === null) return "No due date";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days === -1) return "1 day late";
  return days < 0 ? `${-days} days late` : `${days} days left`;
}

export function formatDate(iso: string): string {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`)
    .toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Soonest (or most overdue) first. */
export const byDueDate = (a: Book, b: Book) => (daysLeft(a) ?? Infinity) - (daysLeft(b) ?? Infinity);

export function authorNames(book: Book): string {
  return (book.authors ?? []).map((a) => (typeof a === "string" ? "" : a.name)).filter(Boolean).join(", ");
}

export function matches(query: string, ...fields: (string | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  return !q || fields.some((f) => f?.toLowerCase().includes(q));
}
