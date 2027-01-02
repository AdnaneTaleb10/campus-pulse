import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

type Props = {
  title: string;
  children: ReactNode;
};

/** Explains what the viewer's role allows on this page. */
export default function AccessNote({ title, children }: Props) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-indigo-100/70 p-4 text-dark">
      <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />
      <p className="text-sm leading-6">
        <span className="font-semibold">{title}.</span> {children}
      </p>
    </div>
  );
}
