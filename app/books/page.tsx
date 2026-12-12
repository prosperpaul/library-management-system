"use client";

import { useState } from "react";
import BookDialog from "@/components/library/BookDialog";
import Cover from "@/components/library/Cover";
import StatePill from "@/components/library/StatePill";
import Field from "@/components/ui/Field";
import FormDialog from "@/components/ui/FormDialog";
import Icon from "@/components/ui/Icon";
import { Empty, LoadError, Loading, PageHead, SearchBox } from "@/components/ui/Page";
import SearchSelect from "@/components/ui/SearchSelect";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { authorNames, bookState, matches } from "@/lib/books";
import { mutate, useResource } from "@/lib/cache";
import type { Book } from "@/lib/types";

const STEP = 36;
const FILTERS = {
  all: { label: "All", test: () => true },
  in: { label: "On shelf", test: (b: Book) => b.status === "IN" },
  out: { label: "On loan", test: (b: Book) => b.status === "OUT" },
  late: { label: "Overdue", test: (b: Book) => bookState(b) === "late" },
};
type Filter = keyof typeof FILTERS;

function AddBook({ onClose }: { onClose: () => void }) {
  const authors = useResource("authors");
  const notify = useToast();
  const [title, setTitle] = useState("");
  const [isbn, setIsbn] = useState("");
  const [year, setYear] = useState("");
  const [author, setAuthor] = useState("");

  const onSubmit = async () => {
    if (!author) throw new Error("Choose an author. If they are missing, add them under Authors first.");
    const book = await api.post("/books", {
      title: title.trim(), isbn: isbn.trim(), authors: [author], ...(year && { publishedYear: Number(year) }),
    });
    mutate("books", (all) => [{ ...book, authors: authors.data.filter((a) => a._id === author) }, ...all]);
    notify(`${title.trim()} was added`);
  };

  return (
    <FormDialog title="Add a book" submitLabel="Add book" onSubmit={onSubmit} onClose={onClose}>
      <Field id="book-title" label="Title" required value={title} onValue={setTitle} placeholder="Things Fall Apart" />
      <SearchSelect id="book-author" label="Author" placeholder="Search authors" loading={authors.loading}
        value={author} onChange={setAuthor}
        options={authors.data.map((a) => ({ id: a._id, label: a.name, detail: a.nationality }))} />
      <Field id="book-isbn" label="ISBN" required value={isbn} onValue={setIsbn} placeholder="978-0385474542" />
      <Field id="book-year" label="Year published" type="number" min={1} max={new Date().getFullYear() + 1}
        value={year} onValue={setYear} placeholder="1958" />
    </FormDialog>
  );
}

export default function BooksPage() {
  const { user } = useAuth();
  const { data: books, loading, error, retry } = useResource("books");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(STEP);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const found = books.filter((b) => matches(query, b.title, b.isbn, authorNames(b)));
  const visible = found.filter(FILTERS[filter].test);

  return (
    <>
      <PageHead title="Books" sub={loading || error ? undefined : `${books.length} in the catalogue`}>
        {user?.role === "admin" && (
          <button className="btn btn-primary" onClick={() => setAdding(true)}><Icon name="plus" />Add a book</button>
        )}
      </PageHead>

      {loading ? <Loading rows={12} variant="cover" /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <div className="toolbar">
            <SearchBox label="Title, author or ISBN" value={query} onValue={(v) => { setQuery(v); setShown(STEP); }} />
            <div className="chips" role="group" aria-label="Filter books">
              {(Object.keys(FILTERS) as Filter[]).map((key) => (
                <button key={key} className="chip" aria-pressed={filter === key} onClick={() => { setFilter(key); setShown(STEP); }}>
                  {FILTERS[key].label}<span>{found.filter(FILTERS[key].test).length}</span>
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <Empty icon="books" title={books.length ? "No books match" : "No books yet"}>
              {books.length > 0 && <button className="btn" onClick={() => { setQuery(""); setFilter("all"); }}>Show all books</button>}
            </Empty>
          ) : (
            <ul className="covers">
              {visible.slice(0, shown).map((b) => (
                <li key={b._id}>
                  <button className="cover-card" onClick={() => setOpen(b._id)}>
                    <Cover title={b.title} author={authorNames(b)} />
                    <strong>{b.title}</strong>
                    <span>{authorNames(b) || "Author not recorded"}</span>
                    <StatePill state={bookState(b)} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {visible.length > shown && (
            <p className="show-more">
              <button className="btn" onClick={() => setShown(shown + STEP)}>Show more ({visible.length - shown} left)</button>
            </p>
          )}
        </>
      )}

      {open && <BookDialog id={open} onClose={() => setOpen(null)} />}
      {adding && <AddBook onClose={() => setAdding(false)} />}
    </>
  );
}
