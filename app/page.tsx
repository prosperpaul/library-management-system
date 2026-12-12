"use client";

import { useState } from "react";
import Link from "next/link";
import BookDialog from "@/components/library/BookDialog";
import IssueDialog from "@/components/library/IssueDialog";
import LoanRow from "@/components/library/LoanRow";
import Shelf from "@/components/library/Shelf";
import { useReturnBook } from "@/components/library/useReturnBook";
import Icon from "@/components/ui/Icon";
import { Empty, LoadError, Loading, PageHead } from "@/components/ui/Page";
import { useAuth } from "@/context/AuthContext";
import { bookState, byDueDate } from "@/lib/books";
import { useResource } from "@/lib/cache";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function TodayPage() {
  const { user } = useAuth();
  const { data: books, loading, error, retry } = useResource("books");
  const students = useResource("students");
  const { returnBook, returning } = useReturnBook();
  const [open, setOpen] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);

  const loans = books.filter((b) => b.status === "OUT").sort(byDueDate);
  const late = loans.filter((b) => bookState(b) === "late").length;
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      <PageHead title={`${greeting()}, ${user?.name.split(" ")[0]}`} sub={today}>
        <button className="btn btn-primary" onClick={() => setIssuing(true)}><Icon name="plus" />Issue a book</button>
      </PageHead>

      {loading ? <Loading rows={5} /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <section className="shelf-panel" aria-labelledby="shelf-title">
            <div className="shelf-head">
              <h2 id="shelf-title">The shelf</h2>
              <p>{loans.length ? "Gaps are books out on loan." : "Every book is in."}</p>
              <Link href="/books">See all {books.length}<Icon name="arrow" size={17} /></Link>
            </div>
            {books.length
              ? <Shelf books={books} onPick={(b) => setOpen(b._id)} />
              : <p className="shelf-none">No books yet. Add the first one from Books.</p>}
          </section>

          <dl className="stats">
            <div className="stat stat-mint"><dt>On the shelf</dt><dd>{books.length - loans.length}</dd></div>
            <div className="stat stat-sky"><dt>Out on loan</dt><dd>{loans.length}</dd></div>
            <div className={late ? "stat stat-late" : "stat stat-plain"}><dt>Overdue</dt><dd>{late}</dd></div>
            <div className="stat stat-pink"><dt>Students</dt><dd>{students.loading || students.error ? "–" : students.data.length}</dd></div>
          </dl>

          <section>
            <div className="section-head">
              <h2>Next due back</h2>
              {loans.length > 6 && <Link href="/borrow">All {loans.length} loans<Icon name="arrow" size={17} /></Link>}
            </div>
            {loans.length === 0
              ? <Empty icon="check" title="Nothing is out on loan" />
              : <ul className="list">{loans.slice(0, 6).map((b) => (
                  <LoanRow key={b._id} book={b} busy={returning === b._id} onOpen={() => setOpen(b._id)} onReturn={() => returnBook(b)} />
                ))}</ul>}
          </section>
        </>
      )}

      {open && <BookDialog id={open} onClose={() => setOpen(null)} />}
      {issuing && <IssueDialog onClose={() => setIssuing(false)} />}
    </>
  );
}
