import { Link } from "react-router-dom";
import logo from "../assets/images/icon.png";

function Footer() {
  return (
    <footer className="bg-dark py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-secondary">
                <img src={logo} alt="CampusPulse logo" />
              </div>
              <span className="text-xl font-bold">CampusPulse</span>
            </Link>

            <p className="text-gray-400">
              Discover events, develop your skills, and connect with our
              university club community.
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/events" className="transition hover:text-white">
                  Events
                </Link>
              </li>
              <li>
                <Link to="/apply" className="transition hover:text-white">
                  Join Our Club
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Administration</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link to="/admin/login" className="transition hover:text-white">
                  Staff Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-700 pt-8 text-center text-gray-400">
          <p>© {new Date().getFullYear()} CampusPulse. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
