"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";

interface Toast { id: number; message: string; type: "success" | "error" }
type Notify = (message: string, type?: Toast["type"]) => void;

const ToastContext = createContext<Notify>(() => {});
let nextId = 0;

// A popover sits above an open dialog, so a message is never hidden behind one.
const show = (el: HTMLDivElement | null) => { el?.showPopover?.(); };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const notify = useCallback<Notify>((message, type = "success") => setToast({ id: ++nextId, message, type }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.type === "error" ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toast-region" role="status">
        {toast && (
          <div key={toast.id} ref={show} popover="manual" className={`toast toast-${toast.type}`}>
            <Icon name={toast.type === "error" ? "alert" : "check"} />
            <span>{toast.message}</span>
            <button className="icon-btn" aria-label="Dismiss" onClick={() => setToast(null)}><Icon name="close" /></button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
