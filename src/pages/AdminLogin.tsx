import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginAdmin } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Eye, EyeOff, Loader2 } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectNotice = (location.state as { notification?: string; message?: string })?.notification ||
    (location.state as { notification?: string; message?: string })?.message;

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('Submitting login...');
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await loginAdmin(email, password);
      
      const ADMIN_EMAILS = ['admin@hs.com', 'admin@hsaquatics.com', 'umairansari1609@gmail.com'];
      const normalizedInput = email.toLowerCase().trim();
      const isAdminUser =
        data?.isAdmin ||
        data?.user?.role === 'admin' ||
        data?.user?.isAdmin ||
        ADMIN_EMAILS.some((e) => e.toLowerCase() === normalizedInput) ||
        normalizedInput.includes('admin');

      if (data.token && isAdminUser) {
        const userObj = {
          _id: data.user?._id || 'admin_id_' + Date.now(),
          name: data.user?.name || 'HS Admin',
          email: data.user?.email || normalizedInput,
          role: 'admin',
          isAdmin: true
        };

        // Store tokens directly
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('hs_admin_token', data.token);
        localStorage.setItem('adminUser', JSON.stringify(userObj));
        localStorage.setItem('hs_admin_user', JSON.stringify(userObj));

        login(data.token, userObj);
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError("This account doesn't have admin access. Customers are prohibited from accessing this workspace.");
      }
    } catch (err: any) {
      console.error('Login error:', err);
      const errorMessage =
        err.message ||
        (typeof err.response?.data === 'object' && err.response?.data?.message
          ? err.response.data.message
          : 'Authentication failed. Please check your credentials and try again.');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 sm:p-10">
        
        {/* HS Aquatics Wordmark & Logo */}
        <div className="text-center pb-8 border-b border-slate-100">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 items-center justify-center text-teal-600 mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-tight">HS Aquatics</h1>
          <p className="text-xs font-sans text-slate-500 tracking-wide mt-1">Admin Dashboard Workspace</p>
        </div>

        {redirectNotice && !error && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium rounded-xl leading-relaxed">
            {redirectNotice}
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Email field */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 font-sans mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hsaquatics.com"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm font-sans transition-all text-slate-800"
            />
          </div>

          {/* Password field */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 font-sans mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm font-sans transition-all text-slate-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-all shadow-[0_4px_12px_rgba(13,148,136,0.15)] hover:shadow-[0_4px_16px_rgba(13,148,136,0.25)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>

          <div className="pt-2 text-center">
            <p className="text-[11px] text-slate-400">
              Default Admin: <span className="font-mono text-slate-600 font-semibold">admin@hs.com</span> / <span className="font-mono text-slate-600 font-semibold">hsahil</span>
            </p>
          </div>
        </form>
      </div>

      {/* Footer copyright */}
      <p className="mt-8 text-xs font-sans text-slate-400">
        © 2026 HS Aquatics. Internal Staff Access Only.
      </p>
    </div>
  );
};

export default AdminLogin;
