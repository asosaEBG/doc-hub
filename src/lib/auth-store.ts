import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "employee" | "admin";

export interface AuthUser {
  username: string;
  fullName: string;
  role: UserRole;
  department: string;
}

interface AuthState {
  user: AuthUser | null;
  pendingUsername: string | null;
  setPendingUsername: (u: string | null) => void;
  login: (user: AuthUser) => void;
  logout: () => void;
}

// Mock directory
export const MOCK_USERS: Record<string, AuthUser> = {
  "jperez": { username: "jperez", fullName: "Juan Pérez", role: "employee", department: "Operaciones" },
  "mgarcia": { username: "mgarcia", fullName: "María García", role: "employee", department: "Riesgos" },
  "admin": { username: "admin", fullName: "Ana Morales", role: "admin", department: "Cumplimiento" },
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      pendingUsername: null,
      setPendingUsername: (u) => set({ pendingUsername: u }),
      login: (user) => set({ user, pendingUsername: null }),
      logout: () => set({ user: null, pendingUsername: null }),
    }),
    { name: "ebg-auth" },
  ),
);
