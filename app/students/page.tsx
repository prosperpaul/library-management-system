"use client";

import { useState } from "react";
import PersonRow from "@/components/library/PersonRow";
import Field from "@/components/ui/Field";
import FormDialog from "@/components/ui/FormDialog";
import Icon from "@/components/ui/Icon";
import { Empty, LoadError, Loading, PageHead, SearchBox } from "@/components/ui/Page";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { bookState, matches } from "@/lib/books";
import { mutate, useResource } from "@/lib/cache";

const STEP = 50;

function AddStudent({ onClose }: { onClose: () => void }) {
  const notify = useToast();
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");

  const onSubmit = async () => {
    const student = await api.post("/students", {
      name: name.trim(), studentId: studentId.trim(), email: email.trim(), department: department.trim(),
    });
    mutate("students", (all) => [...all, student]);
    notify(`${name.trim()} was registered`);
  };

  return (
    <FormDialog title="Register a student" submitLabel="Register student" onSubmit={onSubmit} onClose={onClose}>
      <Field id="student-name" label="Full name" required value={name} onValue={setName} placeholder="Emeka Obi" />
      <Field id="student-id" label="Student ID" required value={studentId} onValue={setStudentId} placeholder="STU-001" />
      <Field id="student-email" label="Email" type="email" required value={email} onValue={setEmail} placeholder="emeka@school.edu" />
      <Field id="student-dept" label="Department" value={department} onValue={setDepartment} placeholder="Computer Science" />
    </FormDialog>
  );
}

export default function StudentsPage() {
  const { user } = useAuth();
  const { data: students, loading, error, retry } = useResource("students");
  const { data: books } = useResource("books");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(STEP);
  const [adding, setAdding] = useState(false);

  const found = students
    .filter((s) => matches(query, s.name, s.studentId, s.department, s.email))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHead title="Students" sub={loading || error ? undefined : `${students.length} registered`}>
        {user?.role === "admin" && (
          <button className="btn btn-primary" onClick={() => setAdding(true)}><Icon name="plus" />Register a student</button>
        )}
      </PageHead>

      {loading ? <Loading /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <div className="toolbar">
            <SearchBox label="Name, ID, department or email" value={query} onValue={(v) => { setQuery(v); setShown(STEP); }} />
          </div>
          {found.length === 0 ? <Empty icon="students" title={students.length ? "No students match" : "No students registered yet"} /> : (
            <ul className="list">
              {found.slice(0, shown).map((s) => {
                const loans = books.filter((b) => b.borrowedBy?._id === s._id);
                const late = loans.some((b) => bookState(b) === "late");
                return (
                  <PersonRow key={s._id} name={s.name} detail={[s.studentId, s.department].filter(Boolean).join(", ")}>
                    {s.email && <span className="person-extra">{s.email}</span>}
                    {loans.length > 0 && (
                      <span className={`pill pill-${late ? "late" : "out"}`} title={loans.map((b) => b.title).join(", ")}>
                        {loans.length} on loan{late && ", overdue"}
                      </span>
                    )}
                  </PersonRow>
                );
              })}
            </ul>
          )}
          {found.length > shown && (
            <p className="show-more">
              <button className="btn" onClick={() => setShown(shown + STEP)}>Show more ({found.length - shown} left)</button>
            </p>
          )}
        </>
      )}
      {adding && <AddStudent onClose={() => setAdding(false)} />}
    </>
  );
}
