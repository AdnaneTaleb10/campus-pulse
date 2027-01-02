import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import LoadState from "../../components/shared/LoadState";

const reload = () => window.location.reload();

function ClientLayout() {
  const { pathname, hash, key } = useLocation();
  const visited = useRef<{ pathname: string; key: string }>(undefined);

  // Open pages at the top, then glide to the section named in the link. The
  // sections' scroll-margin keeps their headings below the sticky navbar.
  useEffect(() => {
    const previous = visited.current;
    if (previous?.key === key) return;
    visited.current = { pathname, key };

    const samePage = previous?.pathname === pathname;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const behavior = previous && !reducedMotion ? "smooth" : "instant";
    const section = hash && document.getElementById(hash.slice(1));

    if (!samePage) window.scrollTo({ top: 0, behavior: "instant" });
    if (section) section.scrollIntoView({ behavior });
    else if (samePage) window.scrollTo({ top: 0, behavior });
  }, [pathname, hash, key]);

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-900 antialiased">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-dvh">
              <LoadState error="" onRetry={reload} />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default ClientLayout;
