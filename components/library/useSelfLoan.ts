"use client";

import { useState } from "react";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { mutate, refresh } from "@/lib/cache";
import { formatDate } from "@/lib/books";
import type { Book } from "@/lib/types";

/** A member borrowing and returning books for themselves. */
export function useSelfLoan() {
  const notify = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (book: Book, action: "borrow-self" | "return-self") => {
    setBusy(book._id);
    try {
      const { book: saved } = await api.post(`/books/${book._id}/${action}`, {});
      mutate("books", (all) => all.map((b) => b._id === book._id
        ? { ...b, status: saved.status, returnDate: saved.returnDate, borrowedBy: null, mine: saved.mine } : b));
      mutate("mine", (mine) => mine); // reload, ignoring any request already under way
      notify(action === "borrow-self"
        ? `${book.title} is yours until ${formatDate(saved.returnDate)}`
        : `${book.title} is back on the shelf`);
      return true;
    } catch (e) {
      notify(errorMessage(e, action === "borrow-self" ? "The book was not borrowed. Try again." : "The return was not recorded. Try again."), "error");
      // Someone else may have taken it meanwhile: show the shelf as it is now.
      refresh("books");
      return false;
    } finally {
      setBusy(null);
    }
  };

  return {
    borrow: (book: Book) => run(book, "borrow-self"),
    giveBack: (book: Book) => run(book, "return-self"),
    busy,
  };
}
