import { createContext, useContext } from "react";
import type { UndoOffer } from "../types/api";

export type ToastType = "success" | "error";

/** With an undo offer, the toast stays exactly as long as the offer is valid. */
export type ShowToast = (
  type: ToastType,
  message: string,
  undo?: UndoOffer,
) => void;

export const ToastContext = createContext<ShowToast | null>(null);

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
}
