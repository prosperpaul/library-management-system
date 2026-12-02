"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "attendant";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => void;
  loading: boolean;
}

function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 < Date.now();
  } catch {
    return true; // malformed token
  }
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken && isTokenExpired(storedToken)) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } else if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Calls an auth endpoint and, on success, stores the session.
  // Returns null on success or an error message to show the user.
  const authenticate = async (
    endpoint: string, body: Record<string, unknown>, fallback: string,
  ): Promise<string | null> => {
    try {
      const data = await api.post(endpoint, body, false);
      if (data.token) {
        const user: User = {
          id: data._id,
          name: data.name,
          email: data.email,
          role: data.role || "attendant",
        };
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(user));
        setToken(data.token);
        setUser(user);
        return null;
      }
      return data.message || fallback;
    } catch (e: any) {
      if (e instanceof TypeError) {
        return "Could not connect to server";
      }
      return e.message || fallback;
    }
  };

  const login = (email: string, password: string) =>
    authenticate("/auth/login", { email, password }, "Invalid credentials");

  const register = (name: string, email: string, password: string) =>
    authenticate("/auth/register", { name, email, password }, "Registration failed. Try again.");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);