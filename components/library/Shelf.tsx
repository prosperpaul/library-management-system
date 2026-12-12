import type { CSSProperties } from "react";
import { authorNames, bookState, dueText } from "@/lib/books";
import { clothFor, hash } from "@/lib/cloth";
import type { Book } from "@/lib/types";

const MAX = 60;

/** The collection as spines. A book that is out leaves a gap where it stood. */
export default function Shelf({ books, onPick }: { books: Book[]; onPick: (b: Book) => void }) {
  return (
    <div className="shelf-scroll">
      <ul className="shelf">
        {books.slice(0, MAX).map((book) => {
          const state = bookState(book);
          const { bg, fg, alt } = clothFor(book.title);
          const h = hash(book.title);
          const style = {
            "--c-bg": bg, "--c-fg": fg, "--c-alt": alt,
            height: `${168 + (h % 5) * 11}px`, width: `${36 + ((h >>> 4) % 4) * 5}px`,
          } as CSSProperties;
          const note = state === "in" ? authorNames(book) : `${book.borrowedBy?.name ?? "On loan"}, ${dueText(book).toLowerCase()}`;
          return (
            <li key={book._id}>
              <button className={`spine ${state === "in" ? `spine-${(h >>> 8) % 3}` : "spine-gap"} ${state === "late" ? "spine-late" : ""}`}
                style={style} onClick={() => onPick(book)} title={`${book.title}. ${note}`}>
                <span>{book.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
