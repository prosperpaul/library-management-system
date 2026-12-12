"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Dialog from "./Dialog";
import { errorMessage } from "@/lib/api";

/** A dialog around a form. `onSubmit` throws to show a message and stay open. */
export default function FormDialog({ title, submitLabel, onSubmit, onClose, children }: {
  title: string; submitLabel: string; onSubmit: () => Promise<void>; onClose: () => void; children: ReactNode;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit();
      onClose();
    } catch (err) {
      setError(errorMessage(err, "That did not save. Try again."));
      setBusy(false);
    }
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <div className="fields">{children}</div>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        </div>
      </form>
    </Dialog>
  );
}
