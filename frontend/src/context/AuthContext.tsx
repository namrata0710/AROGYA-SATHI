import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Language } from '../types';

export type UserRole = 'USER' | 'SENIOR_CITIZEN' | 'NGO' | 'GOVERNMENT' | 'ADMIN';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  language: Language;
  locality: string;
  city?: string;
  state?: string;
  mobile?: string;
  age?: number;
  gender?: string;
  verificationStatus?: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  organizationDetails?: any;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, expectedRole?: string) => Promise<AuthUser>;
  signup: (data: any) => Promise<AuthUser>;
  ngoRegister: (data: any) => Promise<AuthUser>;
  govtRegister: (data: any) => Promise<AuthUser>;
  logout: () => void;
  updateProfile: (data: any) => Promise<AuthUser>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('arogy_sathi_jwt'));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch (err) {
      console.warn('Failed to refresh user:', err);
    }
  };

  // Fetch Current User on Refresh if token exists
  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          // Token invalid/expired
          localStorage.removeItem('arogy_sathi_jwt');
          setToken(null);
          setUser(null);
        }
      } catch (err) {
        console.warn('Failed to verify session token:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const parseJsonResponse = async (res: Response, defaultErrMsg: string) => {
    let data: any = null;
    try {
      const text = await res.text();
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        throw new Error('Backend server is unreachable. Please ensure the backend server is running on port 5000.');
      }
      throw new Error(data?.error || defaultErrMsg);
    }

    if (!data) {
      throw new Error('Received empty or invalid response from server.');
    }

    return data;
  };

  const login = async (email: string, password: string, expectedRole?: string): Promise<AuthUser> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, expectedRole }),
    });

    const data = await parseJsonResponse(res, 'Login failed. Please check your credentials.');

    localStorage.setItem('arogy_sathi_jwt', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (signupData: any): Promise<AuthUser> => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signupData),
    });

    const data = await parseJsonResponse(res, 'Signup failed.');

    localStorage.setItem('arogy_sathi_jwt', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const ngoRegister = async (ngoData: any): Promise<AuthUser> => {
    const res = await fetch('/api/auth/ngo-register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ngoData),
    });

    const data = await parseJsonResponse(res, 'NGO registration failed.');

    localStorage.setItem('arogy_sathi_jwt', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const govtRegister = async (govtData: any): Promise<AuthUser> => {
    const res = await fetch('/api/auth/govt-register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(govtData),
    });

    const data = await parseJsonResponse(res, 'Government registration failed.');

    localStorage.setItem('arogy_sathi_jwt', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('arogy_sathi_jwt');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData: any): Promise<AuthUser> => {
    if (!token) throw new Error('Not authenticated.');
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    });

    const data = await parseJsonResponse(res, 'Failed to update profile.');

    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        signup,
        ngoRegister,
        govtRegister,
        logout,
        updateProfile,
        refreshUser,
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
