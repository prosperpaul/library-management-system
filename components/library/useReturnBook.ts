"use client";

import { useState } from "react";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { mutate } from "@/lib/cache";
import type { Book } from "@/lib/types";

export function useReturnBook() {
  const notify = useToast();
  const [returning, setReturning] = useState<string | null>(null);

  const returnBook = async (book: Book) => {
    setReturning(book._id);
    try {
      await api.post(`/books/${book._id}/return`, {});
      mutate("books", (all) => all.map((b) => b._id === book._id
        ? { ...b, status: "IN", borrowedBy: null, returnDate: null } : b));
      notify(`${book.title} is back on the shelf`);
    } catch (e) {
      notify(errorMessage(e, "The return was not recorded. Try again."), "error");
    } finally {
      setReturning(null);
    }
  };
  return { returnBook, returning };
}
