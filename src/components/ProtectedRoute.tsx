import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
}

const ADMIN_EMAILS = ['admin@hs.com', 'admin@hsaquatics.com', 'umairansari1609@gmail.com'];

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isAdmin, user, loading } = useAuth();
  const navigate = useNavigate();

  // Check development mode or admin email match
  const isDev = import.meta.env.DEV || process.env.NODE_ENV !== 'production';
  const isEmailAdmin = !!user?.email && ADMIN_EMAILS.some((e) => e.toLowerCase() === user.email.toLowerCase());

  // Granted if authenticated + admin, or in dev mode, or matching admin email
  const hasAccess = isDev || isEmailAdmin || (isAuthenticated && isAdmin);

  useEffect(() => {
    if (!loading) {
      if (!hasAccess) {
        navigate('/admin/login', {
          replace: true,
          state: {
            notification: 'Access Denied: You must be signed in with an Administrator account to view the Control Hub.'
          }
        });
      }
    }
  }, [hasAccess, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-sans tracking-wide text-slate-500">Verifying Admin Permissions...</p>
      </div>
    );
  }

  // Graceful fallback while redirect happens
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 text-center space-y-4">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 items-center justify-center text-amber-600 mx-auto">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-800">Admin Permissions Required</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Redirecting to the administrator sign-in portal...
          </p>
          <button
            onClick={() =>
              navigate('/admin/login', {
                replace: true,
                state: { notification: 'Please sign in with administrator credentials.' }
              })
            }
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            Go to Admin Login
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
