import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/images/icon.png";

const links = [
  { label: "Home", path: "/" },
  { label: "Events", path: "/events" },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `transition hover:text-primary ${
      isActive ? "font-medium text-primary" : "text-gray-600"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-secondary">
              <img src={logo} alt="CampusPulse logo" />
            </div>
            <span className="text-xl font-bold text-dark">CampusPulse</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            ))}

            <Link
              to="/apply"
              className="font-medium text-gray-600 transition hover:text-primary"
            >
              Join Our Club
            </Link>

            <Link
              to="/admin/login"
              className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-white transition hover:scale-105 hover:shadow-lg"
            >
              Sign In
            </Link>
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-600 hover:text-primary md:hidden"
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
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={linkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}

            <Link
              to="/apply"
              onClick={() => setIsMenuOpen(false)}
              className="text-gray-600 transition hover:text-primary"
            >
              Join Our Club
            </Link>

            <Link
              to="/admin/login"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-center text-white"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
