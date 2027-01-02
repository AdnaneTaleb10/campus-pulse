import { useState } from "react";

type Props = {
  src: string;
  alt?: string;
  className?: string;
  /** Load at once, for images visible on arrival. */
  eager?: boolean;
};

/**
 * Fills its (positioned) parent. The patterned background behind it shows while
 * the image loads and stays if it can't be loaded.
 */
export default function CoverImage({
  src,
  alt = "",
  className = "",
  eager,
}: Props) {
  const [failedSrc, setFailedSrc] = useState("");

  return (
    <div className="cover-fallback absolute inset-0 overflow-hidden">
      {failedSrc !== src && (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          onError={() => setFailedSrc(src)}
          className={`h-full w-full object-cover ${className}`}
        />
      )}
    </div>
  );
}
