type BadgeVariant = "green" | "red" | "blue" | "amber" | "purple";

const variants: Record<BadgeVariant, { bg: string; color: string }> = {
  green:  { bg: "color-mix(in srgb, var(--success) 15%, transparent)",  color: "var(--success)" },
  red:    { bg: "color-mix(in srgb, var(--danger) 15%, transparent)",   color: "var(--danger)" },
  blue:   { bg: "color-mix(in srgb, var(--info) 15%, transparent)",  color: "var(--info)" },
  amber:  { bg: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent)" },
  purple: { bg: "rgba(139,124,240,0.15)",  color: "#8b7cf0" },
};

export default function Badge({ label, variant = "blue" }: { label: string; variant?: BadgeVariant }) {
  const { bg, color } = variants[variant];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "3px 10px", borderRadius: "20px",
      fontSize: "11px", fontWeight: 500,
      background: bg, color,
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}