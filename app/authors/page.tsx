"use client";

import { useState } from "react";
import PersonRow from "@/components/library/PersonRow";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Field from "@/components/ui/Field";
import FormDialog from "@/components/ui/FormDialog";
import Icon from "@/components/ui/Icon";
import { Empty, LoadError, Loading, PageHead, SearchBox } from "@/components/ui/Page";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { matches } from "@/lib/books";
import { mutate, useResource } from "@/lib/cache";
import type { Author } from "@/lib/types";

function AddAuthor({ onClose }: { onClose: () => void }) {
  const notify = useToast();
  const [name, setName] = useState("");
  const [nationality, setNationality] = useState("");
  const [bio, setBio] = useState("");

  const onSubmit = async () => {
    const author = await api.post("/authors", { name: name.trim(), nationality: nationality.trim(), bio: bio.trim() });
    mutate("authors", (all) => [...all, author]);
    notify(`${name.trim()} was added`);
  };

  return (
    <FormDialog title="Add an author" submitLabel="Add author" onSubmit={onSubmit} onClose={onClose}>
      <Field id="author-name" label="Full name" required value={name} onValue={setName} placeholder="Chinua Achebe" />
      <Field id="author-nation" label="Nationality" value={nationality} onValue={setNationality} placeholder="Nigerian" />
      <div className="field">
        <label htmlFor="author-bio">Short biography<span className="optional">optional</span></label>
        <textarea id="author-bio" className="input" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
      </div>
    </FormDialog>
  );
}

export default function AuthorsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data: authors, loading, error, retry } = useResource("authors");
  const { data: books, loading: booksLoading } = useResource("books");
  const notify = useToast();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Author | null>(null);

  const found = authors
    .filter((a) => matches(query, a.name, a.nationality, a.bio))
    .sort((a, b) => a.name.localeCompare(b.name));
  const countFor = (id: string) =>
    books.filter((b) => b.authors?.some((a) => typeof a !== "string" && a._id === id)).length;

  return (
    <>
      <PageHead title="Authors" sub={loading || error ? undefined : `${authors.length} in the catalogue`}>
        {isAdmin && <button className="btn btn-primary" onClick={() => setAdding(true)}><Icon name="plus" />Add an author</button>}
      </PageHead>

      {loading ? <Loading /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <div className="toolbar"><SearchBox label="Name or nationality" value={query} onValue={setQuery} /></div>
          {found.length === 0 ? <Empty icon="authors" title={authors.length ? "No authors match" : "No authors yet"} /> : (
            <ul className="list">
              {found.map((a) => {
                const count = countFor(a._id);
                return (
                  <PersonRow key={a._id} name={a.name} detail={[a.nationality, a.bio].filter(Boolean).join(". ")}>
                    <span className="person-extra">{count} {count === 1 ? "book" : "books"}</span>
                    {/* The server refuses to delete an author who still has books. */}
                    {isAdmin && count === 0 && !booksLoading && (
                      <button className="icon-btn" aria-label={`Delete ${a.name}`} title="Delete author" onClick={() => setDeleting(a)}>
                        <Icon name="trash" />
                      </button>
                    )}
                  </PersonRow>
                );
              })}
            </ul>
          )}
        </>
      )}

      {adding && <AddAuthor onClose={() => setAdding(false)} />}
      {deleting && (
        <ConfirmDialog title="Delete this author?" confirmLabel="Delete author" onClose={() => setDeleting(null)}
          message={`${deleting.name} will be removed from the catalogue.`}
          onConfirm={async () => {
            try {
              await api.delete(`/authors/${deleting._id}`);
              mutate("authors", (all) => all.filter((a) => a._id !== deleting._id));
              notify(`${deleting.name} was deleted`);
            } catch (e) { notify(errorMessage(e, "The author was not deleted."), "error"); }
          }} />
      )}
    </>
  );
}
