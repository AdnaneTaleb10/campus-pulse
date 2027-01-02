import { Link } from "react-router-dom";
import logo from "../assets/images/icon.png";

// Set VITE_CONTACT_EMAIL in frontend/.env to show an address.
const contactEmail = (
  import.meta.env.VITE_CONTACT_EMAIL as string | undefined
)?.trim();

const links = [
  { label: "About the club", path: "/#about" },
  { label: "Departments", path: "/#departments" },
  { label: "Events", path: "/events" },
  { label: "Join the club", path: "/apply" },
];

function Footer() {
  return (
    <footer className="blueprint bg-dark py-12 text-indigo-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-white">
              <img src={logo} alt="" className="h-9 w-10 object-contain" />
              <span className="font-display text-xl font-bold">
                CampusPulse
              </span>
            </Link>
            <p className="mt-4 max-w-sm leading-7">
              The university's scientific club: students learning programming,
              engineering and research by practising them together.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="font-semibold text-white">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {links.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-semibold text-white">Contact</h2>
            <ul className="mt-4 space-y-2.5">
              {contactEmail && (
                <li>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="break-all hover:text-white"
                  >
                    {contactEmail}
                  </a>
                </li>
              )}
              <li className="max-w-56 leading-7">
                To reach the team, send an{" "}
                <Link to="/apply" className="underline hover:text-white">
                  application
                </Link>{" "}
                or come to an event.
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white">
                  Staff sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-white/15 pt-6 text-sm">
          © {new Date().getFullYear()} CampusPulse
        </p>
      </div>
    </footer>
  );
}

export default Footer;
