"use client";

import { useState } from "react";
import PersonRow from "@/components/library/PersonRow";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Empty, LoadError, Loading, PageHead, SearchBox } from "@/components/ui/Page";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { matches } from "@/lib/books";
import { mutate, useResource } from "@/lib/cache";
import type { Account } from "@/lib/types";

type Role = Account["role"];
const ROLES: { value: Role; label: string }[] = [
  { value: "member", label: "Member" },
  { value: "attendant", label: "Attendant" },
  { value: "admin", label: "Administrator" },
];
const FILTERS = [
  { key: "all", label: "Everyone" },
  { key: "member", label: "Members" },
  { key: "staff", label: "Staff" },
] as const;

export default function AccountsPage() {
  const { user } = useAuth();
  const { data: accounts, loading, error, retry } = useResource("users");
  const notify = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [saving, setSaving] = useState<string | null>(null);
  const [promoting, setPromoting] = useState<Account | null>(null);

  const save = async (account: Account, role: Role) => {
    setSaving(account._id);
    try {
      await api.patch(`/users/${account._id}/role`, { role });
      mutate("users", (all) => all.map((a) => a._id === account._id ? { ...a, role } : a));
      notify(`${account.name} is now ${role === "admin" ? "an administrator" : role === "attendant" ? "an attendant" : "a member"}`);
    } catch (e) {
      notify(errorMessage(e, "The role was not changed."), "error");
    } finally {
      setSaving(null);
    }
  };

  const members = accounts.filter((a) => a.role === "member").length;
  const found = accounts
    .filter((a) => filter === "all" || (filter === "member" ? a.role === "member" : a.role !== "member"))
    .filter((a) => matches(query, a.name, a.email));

  return (
    <>
      <PageHead title="Accounts" sub={loading || error ? undefined
        : `${members} ${members === 1 ? "member" : "members"}, ${accounts.length - members} staff. Anyone can join as a member; make staff here.`} />

      {loading ? <Loading /> : error ? <LoadError message={error} retry={retry} /> : (
        <>
          <div className="toolbar">
            <SearchBox label="Name or email" value={query} onValue={setQuery} />
            <div className="chips" role="group" aria-label="Show">
              {FILTERS.map((f) => (
                <button key={f.key} className="chip" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>{f.label}</button>
              ))}
            </div>
          </div>
          {found.length === 0 ? <Empty icon="students" title="No accounts match" /> : (
            <ul className="list">
              {found.map((a) => {
                const self = a._id === user?.id;
                return (
                  <PersonRow key={a._id} name={a.name} detail={a.email}>
                    {self ? <span className="pill pill-plain">You</span> : (
                      <select className="input role-select" aria-label={`Role for ${a.name}`} value={a.role}
                        disabled={saving === a._id}
                        onChange={(e) => {
                          const role = e.target.value as Role;
                          if (role === "admin") setPromoting(a);
                          else save(a, role);
                        }}>
                        {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    )}
                  </PersonRow>
                );
              })}
            </ul>
          )}
        </>
      )}

      {promoting && (
        <ConfirmDialog title="Make this person an administrator?" confirmLabel="Make administrator"
          onClose={() => setPromoting(null)}
          message={`${promoting.name} will be able to delete books and change anyone's role, including yours.`}
          onConfirm={() => save(promoting, "admin")} />
      )}
    </>
  );
}
