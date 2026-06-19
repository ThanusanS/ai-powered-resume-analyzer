"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { account, OAuthProvider } from "@/lib/appwrite";
import type { User } from "@/lib/types";
import { Models } from "appwrite";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      const session = await account.get();
      setUser(session as unknown as User);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      await account.createEmailPasswordSession(email, password);
    } catch (err: unknown) {
      const appwriteErr = err as { type?: string; code?: number; message?: string };
      if (
        appwriteErr?.type === "user_session_already_exists" ||
        appwriteErr?.code === 400 ||
        appwriteErr?.message?.includes("active")
      ) {
        try {
          await account.deleteSession("current");
        } catch {
          /* session may not exist */
        }
        await account.createEmailPasswordSession(email, password);
      } else {
        throw err;
      }
    }
    await checkUser();
  }

  async function register(name: string, email: string, password: string) {
    await account.create("unique()", email, password, name);
    await login(email, password);
  }

  async function loginWithGoogle() {
    try {
      await account.deleteSession("current");
    } catch {}

    const origin = typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

    account.createOAuth2Session(
      OAuthProvider.Google,
      `${origin}/dashboard`,
      `${origin}/login`
    );
  }

  async function logout() {
    await account.deleteSession("current");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
