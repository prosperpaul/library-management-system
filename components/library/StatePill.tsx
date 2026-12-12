import { STATE_LABEL, type BookState } from "@/lib/books";

export default function StatePill({ state }: { state: BookState }) {
  return <span className={`pill pill-${state}`}>{STATE_LABEL[state]}</span>;
}
