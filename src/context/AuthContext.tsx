import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserRole, RegisterFormData } from '@/types/auth';
import { authService } from '@/services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrPhone: string, password?: string) => Promise<User>;
  register: (payload: RegisterFormData) => Promise<{ requiresVerification: boolean }>;
  logout: () => Promise<void>;
  switchDemoRole: (role: UserRole) => Promise<void>;
  isWorker: boolean;
  isOfficer: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isPendingVerification: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem('fmc_auth_token'));

  useEffect(() => {
    const token = localStorage.getItem('fmc_auth_token');
    if (token) {
      setIsLoading(true);
      authService
        .getCurrentUser()
        .then((res) => {
          if (res.data) {
            setUser(res.data);
          } else {
            setUser(null);
          }
        })
        .catch(() => {
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const login = async (emailOrPhone: string, password?: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await authService.login(emailOrPhone, password);
      setUser(res.data);
      return res.data;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterFormData) => {
    setIsLoading(true);
    try {
      const res = await authService.register(payload);
      setUser(res.data.user);
      return { requiresVerification: res.data.requiresVerification };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const switchDemoRole = async (_role: UserRole) => {
    console.warn('Demo role switching is disabled. Please register or sign in with an authentic municipal account.');
  };

  const isWorker = !!user && user.role.startsWith('worker_');
  const isOfficer = !!user && user.role === 'officer';
  const isAdmin = !!user && (user.role === 'dept_admin' || user.role === 'super_admin');
  const isSuperAdmin = !!user && user.role === 'super_admin';
  const isPendingVerification = !!user && user.verificationStatus === 'pending';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        switchDemoRole,
        isWorker,
        isOfficer,
        isAdmin,
        isSuperAdmin,
        isPendingVerification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
