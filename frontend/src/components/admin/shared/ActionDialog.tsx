import { useEffect, useRef } from "react";
import { buttonDanger, buttonPrimary, buttonSecondary } from "./styles";

type ActionDialogProps = {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: "danger" | "info";
  onClose: () => void;
  onConfirm?: () => void;
};

export default function ActionDialog({
  title,
  message,
  confirmLabel = "Confirm",
  variant = "info",
  onClose,
  onConfirm,
}: ActionDialogProps) {
  const firstButton = useRef<HTMLButtonElement>(null);

  // Starts on the harmless choice.
  useEffect(() => firstButton.current?.focus({ preventScroll: true }), []);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-dark/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <section
        role={onConfirm ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby="action-dialog-title"
        aria-describedby="action-dialog-message"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
      >
        <h2
          id="action-dialog-title"
          className="font-display text-xl font-bold text-dark"
        >
          {title}
        </h2>
        <p
          id="action-dialog-message"
          className="mt-3 whitespace-pre-line leading-7 text-slate-600"
        >
          {message}
        </p>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {onConfirm ? (
            <>
              <button
                ref={firstButton}
                type="button"
                onClick={onClose}
                className={buttonSecondary}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={variant === "danger" ? buttonDanger : buttonPrimary}
              >
                {confirmLabel}
              </button>
            </>
          ) : (
            <button
              ref={firstButton}
              type="button"
              onClick={onClose}
              className={buttonPrimary}
            >
              Got it
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
