const PATHS = {
  home: "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5",
  books: "M4 4h4v16H4zM10 4h4v16h-4zM16.2 4.9l3.8-1 4 15.4-3.8 1z",
  loans: "M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4",
  students: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7M18 14.5a7 7 0 014 6.5",
  authors: "M4 20l1-5L16.5 3.5a2.1 2.1 0 013 0l1 1a2.1 2.1 0 010 3L9 19zM14 6l4 4",
  staff: "M4 5h16v15H4zM9 3v4M15 3v4M12 14a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4zM8 18a4.2 4.2 0 018 0",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  check: "M4 12.5l5.5 5.5L20 7",
  alert: "M12 8v5M12 16.5v.5M12 3l10 18H2z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
  moon: "M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z",
  signout: "M10 4H4v16h6M15 8l4 4-4 4M19 12H9",
  more: "M4 7h16M4 12h16M4 17h16",
  back: "M19 12H5M11 6l-6 6 6 6",
  read: "M2 5c3-1.3 6.5-1.3 10 1 3.5-2.3 7-2.3 10-1v14c-3-1.3-6.5-1.3-10 1-3.5-2.3-7-2.3-10-1zM12 6v14",
  arrow: "M5 12h14M13 6l6 6-6 6",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
