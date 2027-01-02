import { useEffect, useState, type ReactNode } from "react";
import { AuthContext, type AdminUser } from "./auth";
import { UNAUTHORIZED } from "../api/client";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const retry = () => {
    setError("");
    setLoading(true);
    setAttempt((current) => current + 1);
  };

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });

        // Only a 401 means there is no valid session.
        if (response.status === 401) {
          setUser(null);
          return;
        }

        if (!response.ok) throw new Error();

        const data = await response.json();
        setUser(data.user);
      } catch {
        setError("Could not reach the server.");
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, [attempt]);

  useEffect(() => {
    const endSession = () => setUser(null);

    window.addEventListener(UNAUTHORIZED, endSession);
    return () => window.removeEventListener(UNAUTHORIZED, endSession);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, retry, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
