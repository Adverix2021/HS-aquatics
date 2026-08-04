import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tags,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
  BarChart3,
  Boxes,
  Ticket,
  Settings
} from 'lucide-react';

export interface MenuItem {
  label: string;
  href: string;
  icon?: React.ElementType;
  submenu?: { label: string; href: string }[];
}

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const pathname = location.pathname;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(true);

  const menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Store',
      href: '/admin/products',
      icon: Package,
      submenu: [
        { label: 'Products', href: '/admin/products' },
        { label: 'Categories', href: '/admin/categories' },
        { label: 'Inventory', href: '/admin/products?tab=inventory' }
      ]
    },
    {
      label: 'Coupons',
      href: '/admin/coupons',
      icon: Ticket,
    },
    {
      label: 'Orders',
      href: '/admin/orders',
      icon: ShoppingBag,
    },
    {
      label: 'Analytics',
      href: '/admin/analytics',
      icon: BarChart3,
    },
    {
      label: 'Settings',
      href: '/admin/settings',
      icon: Settings,
    }
  ];

  return (
    <>
      {/* Mobile Sticky Header Bar */}
      <div className="md:hidden bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-sm font-bold text-slate-800 leading-none">HS Aquatics</h2>
            <span className="text-[9px] uppercase tracking-wider font-semibold font-display text-teal-600">Admin HQ</span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Slide-down Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[57px] bg-white border-b border-slate-200 shadow-xl z-30 p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon || Package;
              const hasSub = Array.isArray(item.submenu);
              const isActive = pathname.startsWith(item.href);

              if (hasSub) {
                return (
                  <div key={item.label} className="space-y-1">
                    <button
                      onClick={() => setStoreOpen(!storeOpen)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                        isActive ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      <ChevronDown className={`w-4 h-4 transition-transform ${storeOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {storeOpen && item.submenu && (
                      <div className="pl-9 space-y-1">
                        {item.submenu.map((sub) => (
                          <NavLink
                            key={sub.label}
                            to={sub.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={({ isActive: subActive }) =>
                              `block py-2 px-3 rounded-lg text-xs font-medium ${
                                subActive ? 'text-teal-700 bg-teal-50/60 font-bold' : 'text-slate-500 hover:text-slate-800'
                              }`
                            }
                          >
                            {sub.label}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.label}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive: linkActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      linkActive
                        ? 'bg-teal-50 text-teal-700 font-bold border-l-4 border-teal-600'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            {user && (
              <div className="px-3 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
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
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-all cursor-pointer min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout Admin</span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-slate-200 flex-col justify-between h-screen sticky top-0 shrink-0 z-10 shadow-xl border-r border-slate-800">
        <div className="flex-1 py-6 px-4 flex flex-col">
          {/* Brand/Logo Area */}
          <div className="flex items-center gap-3 px-3 pb-6 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-base font-bold text-white tracking-wide leading-tight">HS Aquatics</h2>
              <span className="text-[10px] uppercase tracking-wider font-semibold font-display text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20">Wix-Style Admin</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="mt-6 space-y-1.5 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon || Package;
              const hasSub = Array.isArray(item.submenu);
              const isActive = pathname.startsWith(item.href);

              if (hasSub) {
                return (
                  <div key={item.label} className="space-y-1">
                    <button
                      onClick={() => setStoreOpen(!storeOpen)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0 text-teal-400" />
                        <span>{item.label}</span>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${storeOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {storeOpen && item.submenu && (
                      <div className="pl-9 space-y-1 border-l border-slate-800/80 ml-5 my-1">
                        {item.submenu.map((sub) => (
                          <NavLink
                            key={sub.label}
                            to={sub.href}
                            className={({ isActive: subActive }) =>
                              `block py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                                subActive ? 'text-teal-300 font-bold bg-teal-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                              }`
                            }
                          >
                            {sub.label}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.label}
                  to={item.href}
                  className={({ isActive: linkActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      linkActive
                        ? 'bg-teal-600 text-white shadow-md font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Admin User Profile & Logout Block */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/40">
          {user && (
            <div className="px-3 py-2 bg-slate-800/60 rounded-xl border border-slate-700/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all cursor-pointer min-h-[40px]"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
