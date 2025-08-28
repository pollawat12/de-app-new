import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  loginUser,
  logoutUser,
  signInWithApple,
  getCurrentUser,
  checkAuthStatus,
} from "../api/authService";

type AppleCredentials = {
  user: string;
  email?: string;
  displayName?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: any | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithApple: (credentials: AppleCredentials) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setLoading(true);
      const authStatus = await checkAuthStatus();
      setIsAuthenticated(authStatus.authenticated);
      if (authStatus.authenticated) {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      }
    } catch (error) {
      console.error("Auth check error:", error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier: string, password: string) => {
    try {
      setLoading(true);

      let authSource: "sso" | "local" | "ldap" = "local";
      const isEmail = identifier.includes("@");

      if (isEmail && identifier.endsWith("@stou.ac.th")) {
        authSource = "sso";
      } else if (!isEmail) {
        authSource = "ldap";
      }

      const result = await loginUser(identifier, password, authSource);

      if (!result.success) {
        throw new Error(result.error || "Login failed");
      }

      setIsAuthenticated(true);
      setUser(result.user);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await logoutUser();
      setIsAuthenticated(false);
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithApple = async (credentials: AppleCredentials) => {
    try {
      setLoading(true);
      const result = await signInWithApple(credentials);

      if (!result.success) {
        throw new Error(result.error || "Login with Apple failed");
      }

      setIsAuthenticated(true);
      setUser(result.user);
    } catch (error) {
      console.error("Login with Apple error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, loading, login, logout, loginWithApple }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
