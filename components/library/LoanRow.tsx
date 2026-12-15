import { bookState, dueText, formatDate } from "@/lib/books";
import type { Book } from "@/lib/types";

/** One loan, led by its due date set like the stamp in the back of a book. */
export default function LoanRow({ book, onOpen, onReturn, busy }: {
  book: Book; onOpen: () => void; onReturn: () => void; busy: boolean;
}) {
  const due = book.returnDate ? new Date(`${book.returnDate.slice(0, 10)}T00:00:00Z`) : null;
  const month = due?.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  return (
    <li className="loan">
      <span className={`stamp stamp-${bookState(book)}`}>
        {due ? <><b>{due.getUTCDate()}</b>{month}</> : "No date"}
      </span>
      <button className="loan-main" onClick={onOpen}>
        <strong>{book.title}</strong>
        {book.mine
          ? <span>{book.returnDate ? `Due back ${formatDate(book.returnDate)}` : "On loan to you"}</span>
          : <span>{book.borrowedBy?.name ?? "Borrower not recorded"}{book.borrowedBy?.studentId && `, ${book.borrowedBy.studentId}`}</span>}
      </button>
      <span className={`loan-due loan-due-${bookState(book)}`}>{dueText(book)}</span>
      <button className="btn btn-small" disabled={busy} onClick={onReturn} aria-label={`Return ${book.title}`}>
        {busy ? "Saving…" : "Return"}
      </button>
    </li>
  );
}
