"use client";

import { useCallback, useState, type CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import { authorNames, bookState, dueText } from "@/lib/books";
import { clothFor, hash } from "@/lib/cloth";
import type { Book } from "@/lib/types";

const GAP = 3; // matches .shelf in globals.css
const spineWidth = (book: Book) => 36 + ((hash(book.title) >>> 4) % 4) * 5;

/** Index of the first book on each page, fitting only whole spines into `width`. */
function pageStarts(books: Book[], width: number): number[] {
  const starts = [0];
  let used = 0;
  books.forEach((book, i) => {
    const w = spineWidth(book) + GAP;
    if (used > 0 && used + w > width + GAP) { starts.push(i); used = 0; }
    used += w;
  });
  return starts;
}

function Spine({ book, onPick }: { book: Book; onPick: (b: Book) => void }) {
  const state = bookState(book);
  const { bg, fg, alt } = clothFor(book.title);
  const h = hash(book.title);
  const style = {
    "--c-bg": bg, "--c-fg": fg, "--c-alt": alt, height: `${168 + (h % 5) * 11}px`,
  } as CSSProperties;
  const note = state === "in" ? authorNames(book) : `${book.mine ? "Yours" : book.borrowedBy?.name ?? "On loan"}, ${dueText(book).toLowerCase()}`;
  return (
    <button className={`spine ${state === "in" ? `spine-${(h >>> 8) % 3}` : "spine-gap"} ${state === "late" ? "spine-late" : ""}`}
      style={style} onClick={() => onPick(book)} title={`${book.title}. ${note}`}>
      <span>{book.title}</span>
    </button>
  );
}

/** The collection as spines, a shelf-width at a time. A book that is out leaves a gap where it stood. */
export default function Shelf({ books, onPick }: { books: Book[]; onPick: (b: Book) => void }) {
  const [width, setWidth] = useState(0);
  // Remember a book, not a page number, so turning the phone keeps your place.
  const [first, setFirst] = useState(0);

  const measure = useCallback((el: HTMLUListElement) => {
    const seen = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const starts = width ? pageStarts(books, width) : [0];
  const page = Math.max(0, starts.findLastIndex((s) => s <= first));
  const from = starts[page];
  const to = starts[page + 1] ?? books.length;
  const isLast = page === starts.length - 1;
  const go = (step: number) => {
    const next = starts[page + step];
    if (next !== undefined) setFirst(next);
  };

  return (
    <>
      <ul className="shelf" ref={measure}>
        {width > 0 && books.slice(from, to).map((book) => (
          <li key={book._id} style={{ flexBasis: spineWidth(book), maxWidth: isLast ? spineWidth(book) : undefined }}>
            <Spine book={book} onPick={onPick} />
          </li>
        ))}
      </ul>
      <div className="shelf-board">
        {starts.length > 1 && (
          <>
            <button aria-label="Previous books" aria-disabled={page === 0} onClick={() => go(-1)}><Icon name="back" size={22} /></button>
            <span role="status">{from + 1}–{to} of {books.length}</span>
            <button aria-label="Next books" aria-disabled={isLast} onClick={() => go(1)}><Icon name="arrow" size={22} /></button>
          </>
        )}
      </div>
    </>
  );
}
