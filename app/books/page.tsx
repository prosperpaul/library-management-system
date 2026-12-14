"use client";

import { Suspense, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
import { AUDIENCES, CATEGORIES, categoryOf, SECTIONS } from "@/lib/categories";
import type { Book } from "@/lib/types";

const STEP = 36;
const FILTERS = {
  all: { label: "All", test: () => true },
  in: { label: "On shelf", test: (b: Book) => b.status === "IN" },
  out: { label: "On loan", test: (b: Book) => b.status === "OUT" },
  late: { label: "Overdue", test: (b: Book) => bookState(b) === "late" },
  free: { label: "Read online", test: (b: Book) => Boolean(b.readUrl) },
};
type Filter = keyof typeof FILTERS;

function AddBook({ inCategory, onClose }: { inCategory: string; onClose: () => void }) {
  const authors = useResource("authors");
  const notify = useToast();
  const [title, setTitle] = useState("");
  const [isbn, setIsbn] = useState("");
  const [year, setYear] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState(inCategory);
  const [audience, setAudience] = useState("");

  const onSubmit = async () => {
    if (!author) throw new Error("Choose an author. If they are missing, add them under Authors first.");
    if (!category) throw new Error("Choose a category.");
    const book = await api.post("/books", {
      title: title.trim(), isbn: isbn.trim(), authors: [author], category,
      ...(audience && { audience }), ...(year && { publishedYear: Number(year) }),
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
      <SearchSelect id="book-category" label="Category" placeholder="Search categories"
        value={category} onChange={setCategory}
        options={CATEGORIES.map((c) => ({ id: c.name, label: c.name }))} />
      <div className="field">
        <span className="label" id="book-audience">Best for<span className="optional">optional</span></span>
        <div className="terms" role="group" aria-labelledby="book-audience">
          {AUDIENCES.map((a) => (
            <button type="button" key={a} className="chip" aria-pressed={audience === a} onClick={() => setAudience(audience === a ? "" : a)}>{a}</button>
          ))}
        </div>
      </div>
      <Field id="book-isbn" label="ISBN" required value={isbn} onValue={setIsbn} placeholder="978-0385474542" />
      <Field id="book-year" label="Year published" type="number" min={1} max={new Date().getFullYear() + 1}
        value={year} onValue={setYear} placeholder="1958" />
    </FormDialog>
  );
}

function Books() {
  const params = useSearchParams();
  const category = SECTIONS.find((c) => c.name === params.get("category"))?.name;
  const { user } = useAuth();
  const { data: books, loading, error, retry } = useResource("books");
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(STEP);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const suited = books.filter((b) => !audience || b.audience === audience);
  const inSection = suited.filter((b) => !category || categoryOf(b) === category);
  const found = inSection.filter((b) => matches(query, b.title, b.isbn, authorNames(b), b.category));
  const visible = found.filter(FILTERS[filter].test);

  const counts = new Map<string, number>();
  suited.forEach((b) => counts.set(categoryOf(b), (counts.get(categoryOf(b)) ?? 0) + 1));
  const sections = SECTIONS.filter((c) => counts.has(c.name));
  const narrow = (change: () => void) => { change(); setShown(STEP); };

  return (
    <>
      {category && <Link href="/books" className="back-link"><Icon name="back" size={18} />All categories</Link>}
      <PageHead title={category ?? "Books"} sub={loading || error ? undefined : category
        ? `${inSection.length} ${inSection.length === 1 ? "book" : "books"}${audience && ` for ${audience.toLowerCase()}`}`
        : `${books.length} in the catalogue`}>
        {user?.role === "admin" && (
          <button className="btn btn-primary" onClick={() => setAdding(true)}><Icon name="plus" />Add a book</button>
        )}
      </PageHead>

      {loading ? <Loading rows={12} variant="cover" /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <div className="toolbar">
            <SearchBox label="Title, author or ISBN" value={query} onValue={(v) => narrow(() => setQuery(v))} />
            <div className="chips" role="group" aria-label="Who the book is for">
              {["", ...AUDIENCES].map((a) => (
                <button key={a} className="chip" aria-pressed={audience === a} onClick={() => narrow(() => setAudience(a))}>{a || "All ages"}</button>
              ))}
            </div>
          </div>

          {!category && !query.trim() && sections.length > 0 && (
            <nav aria-label="Categories">
              <ul className="sections">
                {sections.map(({ name, cloth }) => (
                  <li key={name}>
                    <Link href={`/books?category=${encodeURIComponent(name)}`} className="section-tile"
                      style={{ "--c-bg": cloth.bg, "--c-fg": cloth.fg, "--c-alt": cloth.alt } as CSSProperties}>
                      <strong>{name}</strong>
                      <span>{counts.get(name)} {counts.get(name) === 1 ? "book" : "books"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="toolbar toolbar-list">
            {!category && <h2>{query.trim() ? "Results" : "All books"}</h2>}
            <div className="chips" role="group" aria-label="On the shelf or on loan">
              {(Object.keys(FILTERS) as Filter[]).map((key) => (
                <button key={key} className="chip" aria-pressed={filter === key} onClick={() => narrow(() => setFilter(key))}>
                  {FILTERS[key].label}<span>{found.filter(FILTERS[key].test).length}</span>
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <Empty icon="books" title={books.length ? "No books match" : "No books yet"}>
              {books.length > 0 && <button className="btn" onClick={() => { setQuery(""); setFilter("all"); setAudience(""); }}>Clear filters</button>}
            </Empty>
          ) : (
            <ul className="covers">
              {visible.slice(0, shown).map((b) => (
                <li key={b._id}>
                  <button className="cover-card" onClick={() => setOpen(b._id)}>
                    <Cover title={b.title} author={authorNames(b)} />
                    <strong>{b.title}</strong>
                    <span>{authorNames(b) || "Author not recorded"}</span>
                    <span className="card-pills">
                      <StatePill state={bookState(b)} />
                      {b.readUrl && <span className="pill pill-free">Read online</span>}
                    </span>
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
      {adding && <AddBook inCategory={category && category !== "Other" ? category : ""} onClose={() => setAdding(false)} />}
    </>
  );
}

/** A fresh page per category, so search and paging start over. */
function KeyedBooks() {
  return <Books key={useSearchParams().get("category")} />;
}

export default function BooksPage() {
  return <Suspense><KeyedBooks /></Suspense>;
}
