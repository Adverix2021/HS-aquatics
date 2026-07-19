import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchProducts, fetchCategories } from '../services/api';
import { Package, AlertTriangle, Tags, ShieldCheck, TrendingUp, RefreshCw } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    totalCategories: 0,
  });
  const [recentLowStock, setRecentLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetchProducts({ limit: 1000 }), // fetch all to calculate correct numbers
        fetchCategories(),
      ]);

      const productsList = productsRes.products || [];
      const categoriesList = categoriesRes.categories || [];

      const lowStock = productsList.filter((p: any) => p.stockQuantity < 5);

      setStats({
        totalProducts: productsRes.totalCount || productsList.length,
        lowStockCount: lowStock.length,
        totalCategories: categoriesList.length,
      });

      setRecentLowStock(lowStock.slice(0, 5));
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Workspace */}
      <main className="flex-1 overflow-y-auto p-8 lg:p-10">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-200">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">System Overview</span>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Dashboard</h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync System'}</span>
          </button>
        </div>

        {loading ? (
          <div className="h-[calc(100vh-180px)] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-xs font-sans text-slate-400">Assembling workspace matrix...</p>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            
            {/* Staff Welcome Banner */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 bg-teal-50 border border-teal-100 text-teal-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Secure Session Enforced</span>
                </div>
                <h3 className="font-serif text-xl font-bold text-slate-800">Welcome to HS Aquatics Control Hub</h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                  Manage high-acclimated livestock, botanical catalogs, and real-time category registries. All operations are dynamically logged and secured via modern API endpoints.
                </p>
              </div>
              <div className="px-5 py-3.5 bg-slate-50 rounded-xl border border-slate-100 shrink-0 text-center sm:text-left">
                <span className="text-[10px] block font-bold text-slate-400 uppercase tracking-wider">Logistics Speed</span>
                <span className="text-sm font-semibold text-slate-800">100% System Healthy</span>
              </div>
            </div>

            {/* Stat Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Stat 1: Total Products */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Total Specimens</p>
                    <p className="text-4xl font-serif font-bold text-slate-900 mt-2">{stats.totalProducts}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 transition-colors group-hover:bg-teal-100">
                    <Package className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1 text-[10px] text-teal-600 font-semibold font-display">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Fully indexed and synchronized</span>
                </div>
              </div>

              {/* Stat 2: Low Stock */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Low Stock Items</p>
                    <p className={`text-4xl font-serif font-bold mt-2 ${stats.lowStockCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                      {stats.lowStockCount}
                    </p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                    stats.lowStockCount > 0 
                      ? 'bg-red-50 border border-red-100 text-red-600 group-hover:bg-red-100' 
                      : 'bg-teal-50 border border-teal-100 text-teal-600 group-hover:bg-teal-100'
                  }`}>
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 text-[10px] text-slate-500 font-medium">
                  {stats.lowStockCount > 0 
                    ? `Warning: ${stats.lowStockCount} items have less than 5 quantity` 
                    : 'All livestock levels are perfectly normal'}
                </div>
              </div>

              {/* Stat 3: Total Categories */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Active Categories</p>
                    <p className="text-4xl font-serif font-bold text-slate-900 mt-2">{stats.totalCategories}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 transition-colors group-hover:bg-teal-100">
                    <Tags className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 text-[10px] text-slate-500 font-medium">
                  Dynamic category nodes mapped
                </div>
              </div>

            </div>

            {/* Low Stock Watch Section */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <h3 className="font-serif text-base font-bold text-slate-800">Low Stock Alert Panel (<span className="text-xs font-mono font-bold text-red-600">Stock &lt; 5</span>)</h3>
              </div>
              {recentLowStock.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs text-slate-400 font-medium">Awesome! No specimens are running low on stock at this moment.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentLowStock.map((prod) => (
                    <div key={prod._id} className="p-5 flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center gap-4">
                        <img 
                          src={prod.imageUrl || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=150&q=80'} 
                          alt={prod.title} 
                          className="w-9 h-9 object-cover rounded-lg border border-slate-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="font-semibold text-slate-800">{prod.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{prod.category} • {prod.scientificName || 'No scientific name'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full text-[10px] font-mono">
                          {prod.stockQuantity} Left
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono mt-1">₹{prod.price?.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
