import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

function ApplicationSuccess() {
  return (
    <div className="py-12 text-center">
      <CheckCircle size={64} className="mx-auto mb-6 text-green-600" />

      <h2 className="mb-3 text-2xl font-bold text-gray-800">
        Application sent
      </h2>

      <p className="mb-8 text-gray-600">
        Thank you. The club's HR team will read it. Until then, our events are a
        good way to meet us.
      </p>

      <Link
        to="/events"
        className="inline-block rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-secondary"
      >
        See our events
      </Link>
    </div>
  );
}

export default ApplicationSuccess;
