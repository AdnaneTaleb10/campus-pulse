import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/images/icon.png";

const links = [
  { label: "Home", path: "/" },
  { label: "About", path: "/#about" },
  { label: "Departments", path: "/#departments" },
  { label: "Events", path: "/events" },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { pathname, hash } = useLocation();

  // Homepage links differ only by their #section.
  const linkClass = (path: string) => {
    const isActive =
      path === "/events" ? pathname.startsWith(path) : pathname + hash === path;

    return `rounded px-1 py-1 font-medium transition hover:text-primary ${
      isActive ? "text-primary" : "text-slate-600"
    }`;
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-10 items-center justify-center rounded-lg bg-dark">
              <img src={logo} alt="CampusPulse logo" />
            </div>
            <span className="font-display text-xl font-bold text-dark">
              CampusPulse
            </span>
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={linkClass(link.path)}
              >
                {link.label}
              </Link>
            ))}

            <Link to="/apply" className={linkClass("/apply")}>
              Join the club
            </Link>

            <Link
              to="/admin/login"
              className="rounded-lg bg-dark px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary"
            >
              Staff sign in
            </Link>
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-600 hover:text-primary md:hidden"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={linkClass(link.path)}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            <Link
              to="/apply"
              onClick={() => setIsMenuOpen(false)}
              className={linkClass("/apply")}
            >
              Join the club
            </Link>

            <Link
              to="/admin/login"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-lg bg-dark px-4 py-2.5 text-center font-semibold text-white"
            >
              Staff sign in
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
