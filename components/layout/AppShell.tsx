"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Dialog from "@/components/ui/Dialog";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { prefetch, type Key } from "@/lib/cache";
import type { Role } from "@/lib/session";
import { initials } from "@/lib/cloth";

const PUBLIC = ["/login", "/register", "/forgot-password", "/reset-password", "/logout"];

type NavItem = { href: string; label: string; icon: IconName; roles: Role[] };
const ALL: Role[] = ["admin", "attendant", "member"];
const STAFF: Role[] = ["admin", "attendant"];
const NAV: NavItem[] = [
  { href: "/", label: "Today", icon: "home", roles: ALL },
  { href: "/books", label: "Books", icon: "books", roles: ALL },
  { href: "/borrow", label: "Loans", icon: "loans", roles: STAFF },
  { href: "/students", label: "Students", icon: "students", roles: STAFF },
  { href: "/authors", label: "Authors", icon: "authors", roles: ALL },
  { href: "/attendants", label: "Attendants", icon: "staff", roles: STAFF },
  { href: "/accounts", label: "Accounts", icon: "shield", roles: ["admin"] },
];
const ROLE_LABEL: Record<Role, string> = { admin: "Administrator", attendant: "Attendant", member: "Member" };
// What each person's pages draw on, loaded in the background.
const PRELOAD: Record<Role, Key[]> = {
  admin: ["books", "students", "authors", "attendants", "users"],
  attendant: ["books", "students", "authors", "attendants"],
  member: ["books", "authors", "mine"],
};
const ON_PHONE = 4; // the rest sit behind "More"

function NavLink({ href, label, icon, onClick }: NavItem & { onClick?: () => void }) {
  const active = usePathname() === href;
  return (
    <Link href={href} className="nav-link" aria-current={active ? "page" : undefined} onClick={onClick}>
      <Icon name={icon} />{label}
    </Link>
  );
}

function ThemeButton() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button className="nav-link" onClick={toggleTheme}>
      <Icon name={theme === "dark" ? "sun" : "moon"} />{theme === "dark" ? "Light mode" : "Dark mode"}
    </button>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const isPublic = PUBLIC.includes(path);
  const [more, setMore] = useState(false);
  const role: Role = user?.role ?? "member";
  const nav = NAV.filter((n) => n.roles.includes(role));
  // A page this person may not use (say, a member opening /students).
  const page = NAV.find((n) => n.href === path);
  const blocked = Boolean(user && page && !page.roles.includes(role));

  useEffect(() => {
    if (!loading && !user && !isPublic) router.replace("/login");
  }, [user, loading, isPublic, router]);

  useEffect(() => { if (blocked) router.replace("/"); }, [blocked, router]);

  useEffect(() => { if (user && !isPublic) prefetch(PRELOAD[user.role] ?? PRELOAD.member); }, [user, isPublic]);

  if (isPublic) return children;
  if (!user || blocked) return <div className="splash"><Logo /></div>;

  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Main">{nav.map((n) => <NavLink key={n.href} {...n} />)}</nav>
        <div className="sidebar-foot">
          <ThemeButton />
          <Link href="/logout" className="nav-link"><Icon name="signout" />Sign out</Link>
          <div className="me">
            <span className="me-tile">{initials(user.name)}</span>
            <span className="me-text"><b>{user.name}</b>{ROLE_LABEL[role]}</span>
          </div>
        </div>
      </aside>

      <main className="main">{children}</main>

      <nav className="tabbar" aria-label="Main">
        {nav.slice(0, ON_PHONE).map((n) => <NavLink key={n.href} {...n} />)}
        <button className="nav-link" onClick={() => setMore(true)}><Icon name="more" />More</button>
      </nav>
      {more && (
        <Dialog title={user.name} onClose={() => setMore(false)}>
          <div className="more">
            {nav.slice(ON_PHONE).map((n) => <NavLink key={n.href} {...n} onClick={() => setMore(false)} />)}
            <ThemeButton />
            <Link href="/logout" className="nav-link" onClick={() => setMore(false)}><Icon name="signout" />Sign out</Link>
          </div>
        </Dialog>
      )}
    </div>
  );
}
