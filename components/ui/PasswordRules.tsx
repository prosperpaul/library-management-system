import { PASSWORD_RULES } from "@/lib/password";
import Icon from "./Icon";

export default function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="rules" aria-label="Password needs">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(password);
        return <li key={r.label} className={ok ? "is-met" : ""}>{ok && <Icon name="check" size={14} />}{r.label}</li>;
      })}
    </ul>
  );
}
