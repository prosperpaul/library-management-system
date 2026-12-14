"use client";

import { useState } from "react";
import Dialog from "@/components/ui/Dialog";
import Icon from "@/components/ui/Icon";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { authorNames, bookState, dueText, formatDate } from "@/lib/books";
import { mutate, useResource } from "@/lib/cache";
import Cover from "./Cover";
import IssueDialog from "./IssueDialog";
import StatePill from "./StatePill";
import { useReturnBook } from "./useReturnBook";

export default function BookDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: books } = useResource("books");
  const { user } = useAuth();
  const notify = useToast();
  const { returnBook, returning } = useReturnBook();
  const [step, setStep] = useState<"view" | "issue" | "delete">("view");
  const book = books.find((b) => b._id === id);
  if (!book) return null;

  if (step === "issue") return <IssueDialog bookId={id} onClose={onClose} />;
  if (step === "delete") {
    return (
      <ConfirmDialog title="Delete this book?" confirmLabel="Delete book" onClose={onClose}
        message={`${book.title} will be removed from the catalogue for good.`}
        onConfirm={async () => {
          try {
            await api.delete(`/books/${id}`);
            mutate("books", (all) => all.filter((b) => b._id !== id));
            notify(`${book.title} was deleted`);
          } catch (e) {
            notify(errorMessage(e, "The book was not deleted."), "error");
          }
        }} />
    );
  }

  const out = book.status === "OUT";
  return (
    <Dialog title={book.title} onClose={onClose} wide>
      <div className="book-view">
        <Cover title={book.title} author={authorNames(book)} />
        <div className="book-facts">
          <StatePill state={bookState(book)} />
          <dl>
            <div><dt>Author</dt><dd>{authorNames(book) || "Not recorded"}</dd></div>
            <div><dt>ISBN</dt><dd>{book.isbn || "Not recorded"}</dd></div>
            {book.category && <div><dt>Category</dt><dd>{book.category}</dd></div>}
            {book.audience && <div><dt>Best for</dt><dd>{book.audience}</dd></div>}
            {book.publishedYear && <div><dt>Published</dt><dd>{book.publishedYear}</dd></div>}
            {out && <div><dt>Borrowed by</dt><dd>{book.borrowedBy?.name ?? "Not recorded"}</dd></div>}
            {out && book.returnDate && <div><dt>Due back</dt><dd>{formatDate(book.returnDate)} ({dueText(book).toLowerCase()})</dd></div>}
          </dl>
        </div>
      </div>
      {book.readUrl && (
        <a className="read-online" href={book.readUrl} target="_blank" rel="noopener noreferrer">
          <Icon name="read" size={22} />
          <span><b>Read it online, free</b>A public domain copy from Project Gutenberg. Opens in a new tab.</span>
        </a>
      )}
      <div className="dialog-actions">
        {user?.role === "admin" && !out && (
          <button className="btn btn-quiet-danger" onClick={() => setStep("delete")}>Delete book</button>
        )}
        {out
          ? <button className="btn btn-primary" disabled={returning === id} onClick={() => returnBook(book)}>{returning === id ? "Saving…" : "Mark as returned"}</button>
          : <button className="btn btn-primary" onClick={() => setStep("issue")}>Issue this book</button>}
      </div>
    </Dialog>
  );
}
