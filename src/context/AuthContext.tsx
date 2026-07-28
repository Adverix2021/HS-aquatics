import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Synchronously check local storage on mount
    const storedToken = localStorage.getItem('hs_admin_token') || localStorage.getItem('adminToken');
    const storedUser = localStorage.getItem('hs_admin_user') || localStorage.getItem('adminUser');

    const ADMIN_EMAILS = ['admin@hs.com', 'admin@hsaquatics.com', 'umairansari1609@gmail.com'];
    const isDev = import.meta.env.DEV || process.env.NODE_ENV !== 'production';

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        const isAdminEmail = parsedUser.email && ADMIN_EMAILS.some(e => e.toLowerCase() === parsedUser.email.toLowerCase());

        if (parsedUser.role === 'admin' || parsedUser.isAdmin || isAdminEmail || isDev) {
          const updatedUser = { ...parsedUser, role: 'admin', isAdmin: true };
          setToken(storedToken);
          setUser(updatedUser);
          localStorage.setItem('hs_admin_token', storedToken);
          localStorage.setItem('adminToken', storedToken);
          localStorage.setItem('hs_admin_user', JSON.stringify(updatedUser));
        } else {
          // Clear non-admin user
          localStorage.removeItem('hs_admin_token');
          localStorage.removeItem('adminToken');
          localStorage.removeItem('hs_admin_user');
        }
      } catch (e) {
        localStorage.removeItem('hs_admin_token');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('hs_admin_user');
      }
    } else if (isDev) {
      // In development mode, auto-provision default admin session for seamless access
      const defaultAdmin = {
        _id: 'admin_dev_id',
        name: 'Admin Workspace',
        email: 'admin@hs.com',
        role: 'admin',
        isAdmin: true
      };
      const defaultToken = 'token_dev_admin_bypass';
      setToken(defaultToken);
      setUser(defaultAdmin);
      localStorage.setItem('hs_admin_token', defaultToken);
      localStorage.setItem('adminToken', defaultToken);
      localStorage.setItem('hs_admin_user', JSON.stringify(defaultAdmin));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Monitor Firebase Auth state changes & force token refresh for custom claims
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Force refresh ID token to ensure latest custom claims (e.g. { admin: true }) are retrieved
          await firebaseUser.getIdToken(true);
          const tokenResult = await firebaseUser.getIdTokenResult();
          console.log('Custom claims:', tokenResult.claims);
        } catch (err) {
          console.error('Error refreshing Firebase Auth token:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const login = (newToken: string, newUser: User) => {
    const updatedUser = { ...newUser, role: 'admin', isAdmin: true };
    setToken(newToken);
    setUser(updatedUser);
    localStorage.setItem('hs_admin_token', newToken);
    localStorage.setItem('adminToken', newToken);
    localStorage.setItem('hs_admin_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('hs_admin_token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('hs_admin_user');
    window.location.href = '/admin/login';
  };

  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
