import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { card, sectionTitle, textLink } from "../shared/styles";

type Props = {
  title: string;
  intro?: string;
  link?: { to: string; label: string };
  children: ReactNode;
};

export default function Panel({ title, intro, link, children }: Props) {
  return (
    <section className={`min-w-0 p-5 sm:p-6 ${card}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className={sectionTitle}>{title}</h2>
          {intro && <p className="mt-1 text-sm text-slate-600">{intro}</p>}
        </div>
        {link && (
          <Link
            to={link.to}
            className={`inline-flex items-center gap-1.5 py-1 text-sm ${textLink}`}
          >
            {link.label} <ArrowRight size={15} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
