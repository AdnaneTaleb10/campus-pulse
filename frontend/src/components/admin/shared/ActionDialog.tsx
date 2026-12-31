import { AlertTriangle, Info, X } from "lucide-react";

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
    const isDanger = variant === "danger";

    return (
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role={onConfirm ? "alertdialog" : "dialog"}
                aria-modal="true"
                aria-labelledby="action-dialog-title"
                aria-describedby="action-dialog-message"
                className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
            >
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${isDanger ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600"}`}>
                        {isDanger ? <AlertTriangle size={23} /> : <Info size={23} />}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X size={18} />
                    </button>
                </div>

                <h2 id="action-dialog-title" className="text-lg font-bold text-slate-900">
                    {title}
                </h2>
                <p id="action-dialog-message" className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {message}
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    {onConfirm && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onConfirm ? () => {
                            onConfirm();
                            onClose();
                        } : onClose}
                        className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${isDanger ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-700"}`}
                    >
                        {onConfirm ? confirmLabel : "Got it"}
                    </button>
                </div>
            </section>
        </div>
    );
}
