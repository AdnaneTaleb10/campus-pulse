import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth";
import AuthCard from "../../components/client/AuthCard";
import { authButton, authInput } from "../../components/client/authStyles";

function Login() {
  const navigate = useNavigate();
  const { user, loading, setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Invalid username or password.",
        );
      }

      setUser(data.user);
      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Staff sign in"
      intro="For the club leader, HR and department managers."
      footer={
        <Link to="/" className="font-medium text-primary hover:underline">
          Back to the website
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block font-medium text-slate-700">
          Email
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            className={authInput}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="block font-medium text-slate-700">
          Password
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={authInput}
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || loading}
          className={authButton}
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthCard>
  );
}

export default Login;
