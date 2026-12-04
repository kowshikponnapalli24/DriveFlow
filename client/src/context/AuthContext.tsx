
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import api from "../services/api";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "ADMIN" | "CUSTOMER";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    phone?: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("driveflow_token")
  );
  const [loading, setLoading] = useState(true);

  const saveAuth = (data: any) => {
    const payload = data.data ?? data;
    const receivedToken = payload.token;
    const receivedUser = payload.user;

    if (!receivedToken || !receivedUser) {
      throw new Error("Unexpected authentication response");
    }

    localStorage.setItem("driveflow_token", receivedToken);

    setToken(receivedToken);
    setUser(receivedUser);
  };

  const login = async (email: string, password: string) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    saveAuth(response.data);
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string
  ) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
      phone,
    });

    saveAuth(response.data);
  };

  const logout = () => {
    localStorage.removeItem("driveflow_token");
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        const payload = response.data.data ?? response.data;

        setUser(payload.user ?? payload);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
