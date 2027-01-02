import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import CoverImage from "../../client/CoverImage";

type Props = {
  title: string;
  image: string;
  intro?: string;
  /** The page's main button. */
  action?: ReactNode;
  /** A StatStrip, shown at the bottom of the header. */
  stats?: ReactNode;
  back?: { to: string; label: string };
  children: ReactNode;
};

/** Frame of every admin page: a compact version of the public image header. */
export default function AdminPage({
  title,
  image,
  intro,
  action,
  stats,
  back,
  children,
}: Props) {
  return (
    <>
      <title>{`${title} | CampusPulse`}</title>

      <section className="relative isolate bg-dark text-white">
        <div className="absolute inset-0 -z-10">
          <CoverImage src={image} eager />
          <div className="absolute inset-0 bg-linear-to-r from-dark via-dark/90 to-dark/50" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="py-8 sm:py-10">
            {back && (
              <Link
                to={back.to}
                className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-200 hover:text-white"
              >
                <ArrowLeft size={16} />
                {back.label}
              </Link>
            )}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="font-display text-3xl font-bold leading-tight text-balance sm:text-4xl">
                  {title}
                </h1>
                {intro && (
                  <p className="mt-2 max-w-2xl leading-7 text-indigo-100">
                    {intro}
                  </p>
                )}
              </div>
              {action && <div className="shrink-0">{action}</div>}
            </div>
          </div>

          {stats}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </div>
    </>
  );
}
