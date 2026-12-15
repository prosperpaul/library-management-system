import type { ReactNode } from "react";
import Logo from "@/components/ui/Logo";

// colour, height in %, width in px
const SPINES: [string, number, number][] = [
  ["#FFC021", 78, 46], ["#F6A5C0", 92, 34], ["#93C9F4", 70, 54], ["#C93E1C", 86, 40],
  ["#A6DDB8", 64, 48], ["#F58634", 95, 36], ["#2C3C94", 80, 52], ["#F6A5C0", 72, 42],
];

export default function AuthLayout({ title, intro, children, footer }: {
  title: string; intro?: ReactNode; children?: ReactNode; footer?: ReactNode;
}) {
  return (
    <div className="auth">
      <div className="auth-art">
        <Logo />
        <p className="auth-line">An open library. Join, borrow, read.</p>
        <div className="auth-shelf" aria-hidden="true">
          {SPINES.map(([background, h, width], i) => <i key={i} style={{ background, height: `${h}%`, width }} />)}
        </div>
      </div>
      <main className="auth-main">
        <div className="auth-form">
          <h1>{title}</h1>
          {intro && <p className="auth-intro">{intro}</p>}
          {children}
          {footer && <p className="auth-foot">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
