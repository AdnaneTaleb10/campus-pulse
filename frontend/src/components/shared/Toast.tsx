import { useCallback, useRef, useState, type ReactNode } from "react";
import { Check, Undo2, X, XCircle } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import {
  ToastContext,
  type ShowToast,
  type ToastType,
} from "../../context/toast";
import type { UndoOffer } from "../../types/api";

type ToastItem = {
  id: number;
  type: ToastType;
  message: string;
  undo?: UndoOffer;
};

const MAX_VISIBLE = 4;

const variants = {
  success: {
    title: "Success",
    role: "status",
    icon: Check,
    duration: 4000,
    card: "border-green-200 bg-green-50",
    badge: "bg-green-600",
    heading: "text-green-800",
    track: "bg-green-200",
    bar: "bg-green-600",
  },
  error: {
    title: "Error",
    role: "alert",
    icon: XCircle,
    duration: 6000,
    card: "border-red-200 bg-red-50",
    badge: "bg-red-600",
    heading: "text-red-800",
    track: "bg-red-200",
    bar: "bg-red-600",
  },
};

function Toast({
  toast,
  onClose,
  onUndo,
}: {
  toast: ToastItem;
  onClose: (id: number) => void;
  onUndo: (toast: ToastItem) => void;
}) {
  const variant = variants[toast.type];
  const Icon = variant.icon;

  return (
    <div
      role={variant.role}
      data-toast={toast.type}
      className={`toast-enter pointer-events-auto shrink-0 overflow-hidden rounded-xl border shadow-lg shadow-slate-900/10 ${variant.card}`}
    >
      <div className="flex items-start gap-3 p-3.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${variant.badge}`}
        >
          <Icon size={18} />
        </span>

        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold ${variant.heading}`}>
            {variant.title}
          </p>
          <p className="text-sm text-slate-600">{toast.message}</p>
        </div>

        {toast.undo && (
          <button
            type="button"
            onClick={() => onUndo(toast)}
            className="flex shrink-0 items-center gap-1.5 self-center rounded-lg border border-green-300 bg-white px-3 py-1.5 text-sm font-semibold text-green-800 transition hover:bg-green-100"
          >
            <Undo2 size={15} />
            Undo
          </button>
        )}

        <button
          type="button"
          onClick={() => onClose(toast.id)}
          aria-label="Dismiss"
          className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-slate-700"
        >
          <X size={16} />
        </button>
      </div>

      {/* The bar is the timer: the toast closes when its animation ends. */}
      <div className={`h-1.5 ${variant.track}`}>
        <div
          data-toast-bar
          className={`toast-bar h-full origin-left ${variant.bar}`}
          style={{
            animationDuration: `${toast.undo?.expires_in ?? variant.duration}ms`,
          }}
          onAnimationEnd={() => onClose(toast.id)}
        />
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const showToast = useCallback<ShowToast>((type, message, undo) => {
    const id = ++nextId.current;

    setToasts((current) =>
      [...current, { id, type, message, undo }].slice(-MAX_VISIBLE),
    );
  }, []);

  const close = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  // Closing first rules out a second click; the api call makes views refetch.
  async function undo(toast: ToastItem) {
    close(toast.id);

    try {
      const { message } = await api<{ message: string }>(
        `/admin/undo/${toast.undo?.id}`,
        { method: "POST" },
      );
      showToast("success", message);
    } catch (err) {
      showToast("error", errorMessage(err));
    }
  }

  return (
    <ToastContext.Provider value={showToast}>
      {children}

      <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-130 flex max-h-[calc(100dvh-2rem)] flex-col gap-3 overflow-hidden sm:bottom-6 sm:left-auto sm:right-6 sm:w-96">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={close} onUndo={undo} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
