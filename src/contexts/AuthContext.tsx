"use client";

import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";
import { getAuthManager } from "@/lib/auth";
import { createAuthManager } from "@lit-protocol/auth/src/lib/AuthManager/auth-manager";

type AuthManager = ReturnType<typeof createAuthManager>;

interface AuthContextType {
  authManager: AuthManager | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authManager, setAuthManager] = useState<AuthManager | null>(null);

  useEffect(() => {
    // Initialize auth manager only on the client
    setAuthManager(getAuthManager());
  }, []);

  return (
    <AuthContext.Provider value={{ authManager }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
