import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export default function EmptyState({ icon: Icon, title, text }: Props) {
  return (
    <div className="px-5 py-12 text-center">
      <Icon size={30} className="mx-auto text-indigo-300" />
      <p className="font-display mt-3 font-bold text-dark">{title}</p>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
    </div>
  );
}
