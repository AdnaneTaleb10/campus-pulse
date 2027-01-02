import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import circuit from "../../assets/images/site/circuit.webp";
import logo from "../../assets/images/icon.png";
import CoverImage from "./CoverImage";

type Props = {
  title: string;
  intro: string;
  footer: ReactNode;
  children: ReactNode;
};

/** Frame of the staff sign-in page. */
export default function AuthCard({ title, intro, footer, children }: Props) {
  return (
    <div className="grid min-h-dvh font-sans lg:grid-cols-2">
      <title>{`${title} | CampusPulse`}</title>

      <div className="relative hidden bg-dark lg:block">
        <CoverImage src={circuit} eager />
        <div className="absolute inset-0 bg-dark/50" />
      </div>

      <main className="flex items-center justify-center bg-white px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-10 items-center justify-center rounded-lg bg-dark">
              <img src={logo} alt="" />
            </span>
            <span className="font-display text-xl font-bold text-dark">
              CampusPulse
            </span>
          </Link>

          <h1 className="font-display mt-10 text-3xl font-bold text-dark">
            {title}
          </h1>
          <p className="mt-2 leading-7 text-slate-600">{intro}</p>

          <div className="mt-8">{children}</div>

          <div className="mt-8 border-t border-slate-200 pt-5 text-sm">
            {footer}
          </div>
        </div>
      </main>
    </div>
  );
}
