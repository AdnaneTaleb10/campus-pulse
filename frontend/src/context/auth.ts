import { createContext, useContext } from "react";

export type AdminUser = {
  id: number;
  username: string;
  role: "Club Leader" | "HR" | "Department Manager";
  departmentId: number | null;
  memberId: number | null;
};

export type AuthContextType = {
  user: AdminUser | null;
  loading: boolean;
  setUser: (user: AdminUser | null) => void;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
