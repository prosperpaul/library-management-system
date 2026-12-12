"use client";

import { useState } from "react";
import FormDialog from "@/components/ui/FormDialog";
import SearchSelect from "@/components/ui/SearchSelect";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { authorNames, formatDate } from "@/lib/books";
import { mutate, useResource } from "@/lib/cache";

const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const TERMS = [["1 week", 7], ["2 weeks", 14], ["1 month", 30]] as const;

export default function IssueDialog({ bookId = "", onClose }: { bookId?: string; onClose: () => void }) {
  const books = useResource("books");
  const students = useResource("students");
  const attendants = useResource("attendants");
  const notify = useToast();
  const [book, setBook] = useState(bookId);
  const [student, setStudent] = useState("");
  const [attendant, setAttendant] = useState("");
  const [due, setDue] = useState(() => inDays(14));

  const onSubmit = async () => {
    if (!book) throw new Error("Choose a book.");
    if (!student) throw new Error("Choose the student borrowing it.");
    if (!attendant) throw new Error("Choose the attendant issuing it.");
    await api.post(`/books/${book}/borrow`, { studentId: student, attendantId: attendant, returnDate: due });
    const who = students.data.find((s) => s._id === student);
    mutate("books", (all) => all.map((b) => b._id === book
      ? { ...b, status: "OUT", returnDate: due, borrowedBy: who && { _id: who._id, name: who.name, studentId: who.studentId } }
      : b));
    notify(`Issued to ${who?.name ?? "student"}, due ${formatDate(due)}`);
  };

  return (
    <FormDialog title="Issue a book" submitLabel="Issue book" onSubmit={onSubmit} onClose={onClose}>
      <SearchSelect id="issue-book" label="Book" placeholder="Title or author" loading={books.loading}
        value={book} onChange={setBook}
        options={books.data.filter((b) => b.status === "IN").map((b) => ({ id: b._id, label: b.title, detail: authorNames(b) }))} />
      <SearchSelect id="issue-student" label="Student" placeholder="Name or student ID" loading={students.loading}
        value={student} onChange={setStudent}
        options={students.data.map((s) => ({ id: s._id, label: s.name, detail: s.studentId }))} />
      <SearchSelect id="issue-attendant" label="Issued by" placeholder="Attendant name" loading={attendants.loading}
        value={attendant} onChange={setAttendant}
        options={attendants.data.map((a) => ({ id: a._id, label: a.name, detail: a.staffId }))} />
      <div className="field">
        <label htmlFor="issue-due">Due back</label>
        <div className="terms">
          {TERMS.map(([label, n]) => (
            <button type="button" key={n} className="chip" aria-pressed={due === inDays(n)} onClick={() => setDue(inDays(n))}>{label}</button>
          ))}
        </div>
        <input id="issue-due" type="date" className="input" required min={inDays(0)} value={due} onChange={(e) => setDue(e.target.value)} />
      </div>
    </FormDialog>
  );
}
