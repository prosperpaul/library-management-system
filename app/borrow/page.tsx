"use client";

import { useState } from "react";
import BookDialog from "@/components/library/BookDialog";
import IssueDialog from "@/components/library/IssueDialog";
import LoanRow from "@/components/library/LoanRow";
import { useReturnBook } from "@/components/library/useReturnBook";
import Icon from "@/components/ui/Icon";
import { Empty, LoadError, Loading, PageHead, SearchBox } from "@/components/ui/Page";
import { bookState, byDueDate, matches } from "@/lib/books";
import { useResource } from "@/lib/cache";

const GROUPS = [
  { title: "Overdue", state: "late" },
  { title: "Due in the next 3 days", state: "soon" },
  { title: "Due later", state: "out" },
];

export default function LoansPage() {
  const { data: books, loading, error, retry } = useResource("books");
  const { returnBook, returning } = useReturnBook();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);

  const loans = books.filter((b) => b.status === "OUT").sort(byDueDate);
  const found = loans.filter((b) => matches(query, b.title, b.borrowedBy?.name, b.borrowedBy?.studentId));

  return (
    <>
      <PageHead title="Loans" sub={loading || error ? undefined : `${loans.length} ${loans.length === 1 ? "book" : "books"} out`}>
        <button className="btn btn-primary" onClick={() => setIssuing(true)}><Icon name="plus" />Issue a book</button>
      </PageHead>

      {loading ? <Loading /> : error ? <LoadError message={error} retry={retry} /> : loans.length === 0 ? (
        <Empty icon="loans" title="Nothing is out on loan"><p>Books you issue will be listed here by due date.</p></Empty>
      ) : (
        <>
          <div className="toolbar"><SearchBox label="Book, student or student ID" value={query} onValue={setQuery} /></div>
          {found.length === 0 && <Empty icon="search" title="No loans match" />}
          {GROUPS.map(({ title, state }) => {
            const group = found.filter((b) => bookState(b) === state);
            return group.length > 0 && (
              <section key={title}>
                <div className="section-head"><h2>{title}</h2><span className="count">{group.length}</span></div>
                <ul className="list">{group.map((b) => (
                  <LoanRow key={b._id} book={b} busy={returning === b._id} onOpen={() => setOpen(b._id)} onReturn={() => returnBook(b)} />
                ))}</ul>
              </section>
            );
          })}
        </>
      )}

      {open && <BookDialog id={open} onClose={() => setOpen(null)} />}
      {issuing && <IssueDialog onClose={() => setIssuing(false)} />}
    </>
  );
}
