import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = {
  title: string;
  intro?: string;
  size?: "sm" | "md" | "lg";
  /** Only for dialogs where a stray click can't lose typed text. */
  closeOnBackdrop?: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Buttons that stay visible while the content scrolls. */
  footer?: ReactNode;
};

const widths = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-3xl" };

export default function Modal({
  title,
  intro,
  size = "md",
  closeOnBackdrop,
  onClose,
  children,
  footer,
}: Props) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);

  // Keyboard users continue from the dialog, then return to where they were.
  useEffect(() => {
    const previous = document.activeElement;

    panel.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-dark/70 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        // An open option list closes first and marks the event as handled.
        if (event.key === "Escape" && !event.defaultPrevented) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-xl bg-white shadow-2xl outline-none ${widths[size]}`}
      >
        <div className="blueprint flex shrink-0 items-start justify-between gap-4 bg-dark px-5 py-4 text-white sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl font-bold">
              {title}
            </h2>
            {intro && <p className="mt-1 text-sm text-indigo-200">{intro}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 shrink-0 rounded-lg p-2 text-indigo-200 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto p-5 sm:p-6">{children}</div>

        {footer && (
          <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-slate-200 px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
