import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ShoppingBag, Package, Tags, LogOut, ShieldCheck } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const navItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Manage Orders',
      path: '/admin/orders',
      icon: ShoppingBag,
    },
    {
      name: 'Manage Products',
      path: '/admin/products',
      icon: Package,
    },
    {
      name: 'Manage Categories',
      path: '/admin/categories',
      icon: Tags,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen sticky top-0 shrink-0 z-10">
      <div className="flex-1 py-8 px-4 flex flex-col">
        {/* Brand/Logo Area */}
        <div className="flex items-center gap-3 px-3 pb-8 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-slate-800 tracking-wide leading-tight">HS Aquatics</h2>
            <span className="text-[10px] uppercase tracking-wider font-semibold font-display text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded">Admin HQ</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="mt-8 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-l-4 border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Admin User Profile & Logout Block */}
      <div className="p-4 border-t border-slate-100 space-y-4">
        {user && (
          <div className="px-3 py-2 bg-slate-50/80 rounded-xl border border-slate-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-800 truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
