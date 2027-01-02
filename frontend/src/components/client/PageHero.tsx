import type { ReactNode } from "react";
import CoverImage from "./CoverImage";

type Props = {
  image: string;
  title: string;
  children?: ReactNode;
  /** Shown above the title. */
  top?: ReactNode;
};

/** The image header shared by the inner pages. */
export default function PageHero({ image, title, top, children }: Props) {
  return (
    <section className="relative isolate bg-dark text-white">
      <div className="absolute inset-0 -z-10">
        <CoverImage src={image} eager />
        <div className="absolute inset-0 bg-linear-to-r from-dark via-dark/85 to-dark/35" />
      </div>

      <div className="mx-auto flex min-h-72 max-w-7xl flex-col justify-end px-4 py-12 sm:min-h-80 sm:px-6 lg:px-8">
        {top}
        <h1 className="font-display max-w-3xl text-3xl font-bold leading-tight text-balance sm:text-5xl">
          {title}
        </h1>
        {children}
      </div>
    </section>
  );
}
