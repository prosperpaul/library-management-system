"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Dialog from "@/components/ui/Dialog";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { prefetchAll } from "@/lib/cache";
import { initials } from "@/lib/cloth";

const PUBLIC = ["/login", "/register", "/forgot-password", "/reset-password", "/logout"];

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Today", icon: "home" },
  { href: "/books", label: "Books", icon: "books" },
  { href: "/borrow", label: "Loans", icon: "loans" },
  { href: "/students", label: "Students", icon: "students" },
  { href: "/authors", label: "Authors", icon: "authors" },
  { href: "/attendants", label: "Attendants", icon: "staff" },
];
const ON_PHONE = 4; // the rest sit behind "More"

function NavLink({ href, label, icon, onClick }: (typeof NAV)[number] & { onClick?: () => void }) {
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
  const isPublic = PUBLIC.includes(usePathname());
  const [more, setMore] = useState(false);

  useEffect(() => {
    if (!loading && !user && !isPublic) router.replace("/login");
  }, [user, loading, isPublic, router]);

  // Load every section in the background so each one opens without a wait.
  useEffect(() => { if (user && !isPublic) prefetchAll(); }, [user, isPublic]);

  if (isPublic) return children;
  if (!user) return <div className="splash"><Logo /></div>;

  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Main">{NAV.map((n) => <NavLink key={n.href} {...n} />)}</nav>
        <div className="sidebar-foot">
          <ThemeButton />
          <Link href="/logout" className="nav-link"><Icon name="signout" />Sign out</Link>
          <div className="me">
            <span className="me-tile">{initials(user.name)}</span>
            <span className="me-text"><b>{user.name}</b>{user.role === "admin" ? "Administrator" : "Attendant"}</span>
          </div>
        </div>
      </aside>

      <main className="main">{children}</main>

      <nav className="tabbar" aria-label="Main">
        {NAV.slice(0, ON_PHONE).map((n) => <NavLink key={n.href} {...n} />)}
        <button className="nav-link" onClick={() => setMore(true)}><Icon name="more" />More</button>
      </nav>
      {more && (
        <Dialog title={user.name} onClose={() => setMore(false)}>
          <div className="more">
            {NAV.slice(ON_PHONE).map((n) => <NavLink key={n.href} {...n} onClick={() => setMore(false)} />)}
            <ThemeButton />
            <Link href="/logout" className="nav-link" onClick={() => setMore(false)}><Icon name="signout" />Sign out</Link>
          </div>
        </Dialog>
      )}
    </div>
  );
}
