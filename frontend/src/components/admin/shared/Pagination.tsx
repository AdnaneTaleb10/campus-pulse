import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  pageSize: number;
  total: number;
  /** What is listed, e.g. "members". */
  noun: string;
  onChange: (page: number) => void;
};

const step =
  "flex h-10 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-indigo-300 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600";

export default function Pagination({
  page,
  pageSize,
  total,
  noun,
  onChange,
}: Props) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (item) =>
      item === 1 || item === pageCount || Math.abs(item - page) <= 1,
  );

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-600">
        Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} -{" "}
        {Math.min(page * pageSize, total)} of{" "}
        <span className="font-semibold text-dark">{total}</span> {noun}
      </p>

      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChange(page - 1)}
            disabled={page === 1}
            aria-label="Previous page"
            className={step}
          >
            <ChevronLeft size={16} />
          </button>

          {pages.map((item, index) => (
            <span key={item} className="flex items-center gap-1">
              {index > 0 && item - pages[index - 1] > 1 && (
                <span className="px-0.5 text-sm text-slate-400">…</span>
              )}
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={item === page ? "page" : undefined}
                className={`h-10 min-w-10 rounded-lg px-2 text-sm font-semibold transition ${
                  item === page
                    ? "bg-dark text-white"
                    : "text-slate-600 hover:bg-indigo-50 hover:text-primary"
                }`}
              >
                {item}
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={() => onChange(page + 1)}
            disabled={page === pageCount}
            aria-label="Next page"
            className={step}
          >
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
