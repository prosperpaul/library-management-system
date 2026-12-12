export const PASSWORD_RULES: { label: string; test: (p: string) => boolean }[] = [
  { label: "8 characters", test: (p) => p.length >= 8 },
  { label: "a capital letter", test: (p) => /[A-Z]/.test(p) },
  { label: "a small letter", test: (p) => /[a-z]/.test(p) },
  { label: "a number", test: (p) => /\d/.test(p) },
  { label: "a symbol", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

/** Returns a message to show, or null when the password is strong enough and both copies match. */
export function checkPasswords(password: string, confirm: string): string | null {
  const missing = PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.label);
  if (missing.length) return `Your password still needs ${missing.join(", ")}.`;
  return password === confirm ? null : "The two passwords are different.";
}
