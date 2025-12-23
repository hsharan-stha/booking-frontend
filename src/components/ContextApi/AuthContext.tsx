import { createContext, useContext, useEffect, useState } from "react";
import { useGetInit } from "../ApiCall/Api";
export interface ModuleItem {
  subscriptionId: number | null;
  subscriptionName: string | null;
  discountPercentage: number | null;
  level: number | null;
  appointmentCount: number | null;
  isActive: boolean | null;
  name: string;
  icon: string;
  path: string | null;
  code: string;
  moduleList: ModuleItem[];
}
export interface UserData {
  subscriptionName: string | null;
  level: number | null;
  fullName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  username: string;
  extraFields: any | null;
  moduleList: ModuleItem[];
  branchList: BranchItem[];
}

export interface BranchItem {
  label: string;
  value: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  refetchInit: () => void;
  user: UserData | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  refetchInit: () => {},
  user: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const {
    data: fetchedInit,
    isLoading: pendingInit,
    refetch: refetchInit,
  } = useGetInit();

  useEffect(() => {
    if (pendingInit) return;
    if (fetchedInit?.data) {
      const data = fetchedInit?.data;
      setUser(data);
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, [fetchedInit, pendingInit]);

  const login = async () => {
    if (fetchedInit?.data) {
      const data = fetchedInit?.data;
      setUser(data);
      setIsAuthenticated(true);
    }
  };

  const logout = async () => {
    // setLoading(true);
    setIsAuthenticated(false);
    setUser(null);
    setLoading(false);

    // await refetchInit();
  };

  // if (pendingInit) return <LoadingData />;
  return (
    <AuthContext.Provider
      value={{ isAuthenticated, login, logout, user, loading, refetchInit }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
