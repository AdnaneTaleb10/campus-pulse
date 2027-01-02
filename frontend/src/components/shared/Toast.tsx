import { X } from "lucide-react";

type Props = {
  message: string;
  onClose: () => void;
};

export default function Toast({ message, onClose }: Props) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-[130] flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
    >
      <p className="flex-1 text-sm font-medium text-slate-700">{message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="text-slate-400 hover:text-slate-700"
      >
        <X size={18} />
      </button>
    </div>
  );
}
