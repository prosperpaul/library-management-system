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
import type { Attendant } from "@/lib/types";

const SHIFTS = ["Morning", "Afternoon", "Evening", "Night"];

function AddAttendant({ onClose }: { onClose: () => void }) {
  const notify = useToast();
  const [name, setName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [email, setEmail] = useState("");
  const [shift, setShift] = useState("Morning");

  const onSubmit = async () => {
    const attendant = await api.post("/attendants", { name: name.trim(), staffId: staffId.trim(), email: email.trim(), shift });
    mutate("attendants", (all) => [...all, attendant]);
    notify(`${name.trim()} was added`);
  };

  return (
    <FormDialog title="Add an attendant" submitLabel="Add attendant" onSubmit={onSubmit} onClose={onClose}>
      <Field id="att-name" label="Full name" required value={name} onValue={setName} placeholder="Ngozi Okafor" />
      <Field id="att-id" label="Staff ID" required value={staffId} onValue={setStaffId} placeholder="ATT-001" />
      <Field id="att-email" label="Email" type="email" value={email} onValue={setEmail} placeholder="okafor@school.edu" />
      <div className="field">
        <span className="label" id="att-shift">Shift</span>
        <div className="terms" role="group" aria-labelledby="att-shift">
          {SHIFTS.map((s) => (
            <button type="button" key={s} className="chip" aria-pressed={shift === s} onClick={() => setShift(s)}>{s}</button>
          ))}
        </div>
      </div>
    </FormDialog>
  );
}

export default function AttendantsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data: attendants, loading, error, retry } = useResource("attendants");
  const notify = useToast();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Attendant | null>(null);

  const found = attendants
    .filter((a) => matches(query, a.name, a.staffId, a.shift, a.email))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHead title="Attendants" sub={loading || error ? undefined : `${attendants.length} on staff`}>
        {isAdmin && <button className="btn btn-primary" onClick={() => setAdding(true)}><Icon name="plus" />Add an attendant</button>}
      </PageHead>

      {loading ? <Loading /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <div className="toolbar"><SearchBox label="Name, staff ID or shift" value={query} onValue={setQuery} /></div>
          {found.length === 0 ? <Empty icon="staff" title={attendants.length ? "No attendants match" : "No attendants yet"} /> : (
            <ul className="list">
              {found.map((a) => (
                <PersonRow key={a._id} name={a.name} detail={a.staffId}>
                  {a.email && <span className="person-extra">{a.email}</span>}
                  {a.shift && <span className="pill pill-plain">{a.shift}</span>}
                  {isAdmin && (
                    <button className="icon-btn" aria-label={`Remove ${a.name}`} title="Remove attendant" onClick={() => setRemoving(a)}>
                      <Icon name="trash" />
                    </button>
                  )}
                </PersonRow>
              ))}
            </ul>
          )}
        </>
      )}

      {adding && <AddAttendant onClose={() => setAdding(false)} />}
      {removing && (
        <ConfirmDialog title="Remove this attendant?" confirmLabel="Remove attendant" onClose={() => setRemoving(null)}
          message={`${removing.name} will no longer be listed when issuing books.`}
          onConfirm={async () => {
            try {
              await api.delete(`/attendants/${removing._id}`);
              mutate("attendants", (all) => all.filter((a) => a._id !== removing._id));
              notify(`${removing.name} was removed`);
            } catch (e) { notify(errorMessage(e, "The attendant was not removed."), "error"); }
          }} />
      )}
    </>
  );
}
