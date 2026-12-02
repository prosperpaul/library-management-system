// Helpers that match the backend's Book shape:
//   { status: "IN" | "OUT", authors: [{ _id, name }], borrowedBy, returnDate, ... }

export function isBorrowed(book: { status?: string }): boolean {
  return book?.status === "OUT";
}

export function authorNames(book: { authors?: unknown }): string {
  const list = Array.isArray(book?.authors) ? book.authors : [];
  const names = list
    .map((a: any) => (typeof a === "string" ? "" : a?.name))
    .filter(Boolean);
  return names.length ? names.join(", ") : "—";
}
