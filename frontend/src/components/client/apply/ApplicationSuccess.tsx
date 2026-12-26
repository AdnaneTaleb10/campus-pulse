import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

function ApplicationSuccess() {
  return (
    <div className="py-12 text-center">
      <CheckCircle size={64} className="mx-auto mb-6 text-green-600" />

      <h2 className="mb-3 text-2xl font-bold text-gray-800">
        Application Submitted!
      </h2>

      <p className="mb-8 text-gray-600">
        Thank you for your interest. Our team will review your application.
      </p>

      <Link
        to="/"
        className="inline-block rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-secondary"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default ApplicationSuccess;
