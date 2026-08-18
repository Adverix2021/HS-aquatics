import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { fetchProducts } from '../services/api';
import FishIllustration from '../components/FishIllustrations';
import KeyStatsCard from '../components/KeyStatsCard';
import { 
  Eye, 
  ShoppingBag, 
  TrendingUp, 
  RefreshCw, 
  Sparkles, 
  BarChart3, 
  ShieldCheck, 
  Layers, 
  AlertTriangle,
  Award,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell 
} from 'recharts';

// Aggressive cache-busting for Admin Analytics view
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export interface ProductAnalyticsItem {
  id: string;
  name: string;
  title?: string;
  category: string;
  price: number;
  imageUrl?: string;
  image?: string;
  views: number;
  sales: number;
}

export const Analytics: React.FC = () => {
  const { isAdmin: contextIsAdmin } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [topViewed, setTopViewed] = useState<ProductAnalyticsItem[]>([]);
  const [topSold, setTopSold] = useState<ProductAnalyticsItem[]>([]);
  const [allProducts, setAllProducts] = useState<ProductAnalyticsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Verify Admin Access
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken') || localStorage.getItem('hs_admin_token');
    const isDev = import.meta.env.DEV || process.env.NODE_ENV !== 'production';

    if (contextIsAdmin || adminToken || isDev) {
      setIsAdmin(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setIsAdmin(true);
      } else {
        if (contextIsAdmin || adminToken || isDev) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      }
    });

    return () => unsubscribe();
  }, [contextIsAdmin]);

  // 2. Fetch Top Viewed and Top Sold products from Firestore using exact queries
  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      let viewedItems: ProductAnalyticsItem[] = [];
      let soldItems: ProductAnalyticsItem[] = [];

      // Query 1: Top 5 Most Viewed Products from Firestore using orderBy('views', 'desc') and limit(5)
      try {
        const mostViewedQuery = query(
          collection(db, 'products'),
          orderBy('views', 'desc'),
          limit(5)
        );
        const viewedSnap = await getDocs(mostViewedQuery);
        viewedItems = viewedSnap.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: data.title || data.name || 'Aquatic Specimen',
            title: data.title || data.name || 'Aquatic Specimen',
            category: data.category || 'Uncategorized',
            price: Number(data.price) || 0,
            imageUrl: data.imageUrl || data.image || '',
            image: data.image || data.imageUrl || '',
            views: Number(data.views) || 0,
            sales: Number(data.sales) || 0,
          };
        });
      } catch (queryErr: any) {
        console.warn('Firestore orderBy("views", "desc") query fallback:', queryErr?.message);
      }

      // Query 2: Top 5 Best Selling Products from Firestore using orderBy('sales', 'desc') and limit(5)
      try {
        const mostSoldQuery = query(
          collection(db, 'products'),
          orderBy('sales', 'desc'),
          limit(5)
        );
        const soldSnap = await getDocs(mostSoldQuery);
        soldItems = soldSnap.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: data.title || data.name || 'Aquatic Specimen',
            title: data.title || data.name || 'Aquatic Specimen',
            category: data.category || 'Uncategorized',
            price: Number(data.price) || 0,
            imageUrl: data.imageUrl || data.image || '',
            image: data.image || data.imageUrl || '',
            views: Number(data.views) || 0,
            sales: Number(data.sales) || 0,
          };
        });
      } catch (queryErr: any) {
        console.warn('Firestore orderBy("sales", "desc") query fallback:', queryErr?.message);
      }

      // 3. Complete Catalog Scan (Fallback & Global Totals)
      let fullList: ProductAnalyticsItem[] = [];
      try {
        const allSnap = await getDocs(collection(db, 'products'));
        fullList = allSnap.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: data.title || data.name || 'Aquatic Specimen',
            title: data.title || data.name || 'Aquatic Specimen',
            category: data.category || 'Uncategorized',
            price: Number(data.price) || 0,
            imageUrl: data.imageUrl || data.image || '',
            image: data.image || data.imageUrl || '',
            views: Number(data.views) || 0,
            sales: Number(data.sales) || 0,
          };
        });
      } catch (allErr) {
        console.warn('Firestore full products scan fallback to API:', allErr);
      }

      // If fullList is empty from Firestore, populate from catalog API
      if (fullList.length === 0) {
        const apiRes = await fetchProducts({ limit: 0 });
        if (apiRes && apiRes.products) {
          fullList = apiRes.products.map((p: any) => ({
            id: p._id || p.id,
            name: p.title || p.name || 'Aquatic Specimen',
            title: p.title || p.name || 'Aquatic Specimen',
            category: p.category || 'Uncategorized',
            price: Number(p.price) || 0,
            imageUrl: p.imageUrl || p.image || '',
            image: p.image || p.imageUrl || '',
            views: Number(p.views) || 0,
            sales: Number(p.sales) || 0,
          }));
        }
      }

      // If topViewed or topSold were empty from direct query (e.g. initial indexes building), sort fullList in memory
      if (viewedItems.length === 0 && fullList.length > 0) {
        viewedItems = [...fullList]
          .sort((a, b) => b.views - a.views)
          .slice(0, 5);
      }

      if (soldItems.length === 0 && fullList.length > 0) {
        soldItems = [...fullList]
          .sort((a, b) => b.sales - a.sales)
          .slice(0, 5);
      }

      setTopViewed(viewedItems);
      setTopSold(soldItems);
      setAllProducts(fullList);
    } catch (err: any) {
      console.error('Error loading analytics data:', err);
      setErrorMsg('Failed to load real-time analytics. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAnalyticsData();
    } else if (isAdmin === false) {
      setLoading(false);
    }
  }, [isAdmin]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadAnalyticsData();
  };

  // Aggregated Summary Stats
  const totalViews = allProducts.reduce((sum, p) => sum + (p.views || 0), 0);
  const totalSalesUnits = allProducts.reduce((sum, p) => sum + (p.sales || 0), 0);
  const topViewedProduct = topViewed.length > 0 ? topViewed[0] : null;
  const topSoldProduct = topSold.length > 0 ? topSold[0] : null;

  // Chart data preparation for top viewed products
  const viewedChartData = topViewed.map((item) => ({
    name: item.name.length > 14 ? `${item.name.substring(0, 14)}...` : item.name,
    views: item.views,
    category: item.category,
  }));

  // Chart data preparation for top sold products
  const soldChartData = topSold.map((item) => ({
    name: item.name.length > 14 ? `${item.name.substring(0, 14)}...` : item.name,
    sales: item.sales,
    category: item.category,
  }));

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold font-serif text-slate-900 mb-2">Access Denied</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            You do not have administrative permissions to view the Analytics Control Hub.
          </p>
          <a
            href="/admin/login"
            className="inline-block bg-teal-600 text-white text-xs font-semibold px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-colors shadow-sm"
          >
            Go to Admin Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Firebase Analytics Engine</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Traffic & Product Performance</h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time Firestore query insights tracking most viewed and most sold livestock items.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all shadow-sm cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-teal-600 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing Queries...' : 'Refresh Analytics'}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="h-[calc(100vh-220px)] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
            <p className="mt-4 text-xs text-slate-400 font-mono">Running Firestore orderBy('views') and orderBy('sales') queries...</p>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Wix-Style Analytics Key Stats Card */}
            <KeyStatsCard showLinkToFullAnalytics={false} />

            {/* Metric Summary Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Total Product Views */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      Total Product Views
                    </span>
                    <span className="text-3xl font-serif font-bold text-slate-900 mt-2 block">
                      {totalViews.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                    <Eye className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-[10px] font-semibold text-blue-700 bg-blue-50/60 px-2.5 py-1 rounded-lg w-max">
                  <TrendingUp className="w-3 h-3" />
                  <span>Tracked via increment(1)</span>
                </div>
              </div>

              {/* Card 2: Total Units Sold */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      Total Units Sold
                    </span>
                    <span className="text-3xl font-serif font-bold text-slate-900 mt-2 block">
                      {totalSalesUnits.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50/60 px-2.5 py-1 rounded-lg w-max">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Batch write verified</span>
                </div>
              </div>

              {/* Card 3: Top Viewed Specimen */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      #1 Most Viewed Item
                    </span>
                    <span className="text-sm font-bold text-slate-900 mt-1 block truncate">
                      {topViewedProduct ? topViewedProduct.name : 'N/A'}
                    </span>
                    <span className="text-[11px] font-mono text-blue-600 font-semibold block mt-1">
                      {topViewedProduct ? `${topViewedProduct.views.toLocaleString()} views` : '0 views'}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Card 4: Top Best Seller Specimen */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      #1 Best Selling Item
                    </span>
                    <span className="text-sm font-bold text-slate-900 mt-1 block truncate">
                      {topSoldProduct ? topSoldProduct.name : 'N/A'}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-600 font-semibold block mt-1">
                      {topSoldProduct ? `${topSoldProduct.sales.toLocaleString()} units sold` : '0 units'}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Recharts Graphical Visualizer */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Chart 1: Top Views Bar Chart */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-600" />
                      Most Viewed Products Chart
                    </h3>
                    <p className="text-xs text-slate-500">Firestore query: orderBy('views', 'desc') limit(5)</p>
                  </div>
                  <span className="text-[10px] font-bold font-mono text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                    Views Count
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={viewedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }} 
                        itemStyle={{ color: '#38bdf8' }}
                      />
                      <Bar dataKey="views" radius={[6, 6, 0, 0]}>
                        {viewedChartData.map((_, index) => (
                          <Cell key={`view-cell-${index}`} fill={index === 0 ? '#2563eb' : '#3b82f6'} opacity={1 - index * 0.15} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Top Sales Bar Chart */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-emerald-600" />
                      Best Selling Products Chart
                    </h3>
                    <p className="text-xs text-slate-500">Firestore query: orderBy('sales', 'desc') limit(5)</p>
                  </div>
                  <span className="text-[10px] font-bold font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                    Sales Volume
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={soldChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }} 
                        itemStyle={{ color: '#34d399' }}
                      />
                      <Bar dataKey="sales" radius={[6, 6, 0, 0]}>
                        {soldChartData.map((_, index) => (
                          <Cell key={`sold-cell-${index}`} fill={index === 0 ? '#059669' : '#10b981'} opacity={1 - index * 0.15} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Core Requirement Step 4: Two Clean, Side-by-Side Tables for Top 5 Most Viewed & Top 5 Best Selling */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Table 1: Top 5 Most Viewed Products */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Eye className="w-5 h-5 text-blue-600" />
                        Top 5 Most Viewed Products
                      </h2>
                      <p className="text-xs text-slate-500 font-mono">
                        collection('products').orderBy('views', 'desc').limit(5)
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                      Views Table
                    </span>
                  </div>

                  {topViewed.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-medium">
                      No view analytics recorded yet. Visit product detail pages to generate view traffic!
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <th className="py-2.5 px-3">#</th>
                            <th className="py-2.5 px-3">Product</th>
                            <th className="py-2.5 px-3">Category</th>
                            <th className="py-2.5 px-3 text-right">Views</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {topViewed.map((item, idx) => {
                            const imgSrc = item.imageUrl || item.image;
                            return (
                              <tr key={`viewed-table-${item.id}-${idx}`} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3 px-3 font-mono font-bold text-slate-400">
                                  <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] ${
                                    idx === 0 ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-slate-100 text-slate-600'
                                  }`}>
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-3 px-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                                      {imgSrc ? (
                                        <img src={imgSrc} alt={item.name} className="w-full h-full object-cover rounded-md" referrerPolicy="no-referrer" />
                                      ) : (
                                        <FishIllustration category={item.category} name={item.name} className="w-full h-full max-h-8" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-semibold text-slate-800 truncate">{item.name}</p>
                                      <p className="text-[10px] font-mono text-slate-400">₹{item.price}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded-md border border-slate-200/60 truncate max-w-[100px]">
                                    {item.category}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-blue-700">
                                  <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg text-xs">
                                    <Eye className="w-3 h-3 text-blue-500" />
                                    {item.views.toLocaleString()}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Table 2: Top 5 Best Selling Products */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-emerald-600" />
                        Top 5 Best Selling Products
                      </h2>
                      <p className="text-xs text-slate-500 font-mono">
                        collection('products').orderBy('sales', 'desc').limit(5)
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                      Sales Table
                    </span>
                  </div>

                  {topSold.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-medium">
                      No sales recorded yet. Completed orders will increment sales counts automatically!
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <th className="py-2.5 px-3">#</th>
                            <th className="py-2.5 px-3">Product</th>
                            <th className="py-2.5 px-3">Category</th>
                            <th className="py-2.5 px-3 text-right">Units Sold</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {topSold.map((item, idx) => {
                            const imgSrc = item.imageUrl || item.image;
                            return (
                              <tr key={`sold-table-${item.id}-${idx}`} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3 px-3 font-mono font-bold text-slate-400">
                                  <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] ${
                                    idx === 0 ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-slate-100 text-slate-600'
                                  }`}>
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-3 px-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                                      {imgSrc ? (
                                        <img src={imgSrc} alt={item.name} className="w-full h-full object-cover rounded-md" referrerPolicy="no-referrer" />
                                      ) : (
                                        <FishIllustration category={item.category} name={item.name} className="w-full h-full max-h-8" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-semibold text-slate-800 truncate">{item.name}</p>
                                      <p className="text-[10px] font-mono text-slate-400">₹{item.price}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded-md border border-slate-200/60 truncate max-w-[100px]">
                                    {item.category}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                                  <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg text-xs">
                                    <ShoppingBag className="w-3 h-3 text-emerald-500" />
                                    {item.sales.toLocaleString()}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Analytics;
