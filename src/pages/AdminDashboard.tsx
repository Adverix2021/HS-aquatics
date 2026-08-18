import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { collection, getDocs, query } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { fetchProducts, fetchCategories } from '../services/api';
import Analytics from './Analytics';
import KeyStatsCard from '../components/KeyStatsCard';
import { Package, AlertTriangle, Tags, ShieldCheck, TrendingUp, RefreshCw, ShoppingBag, DollarSign, ArrowRight, Layers, Tag } from 'lucide-react';
import { subscribeStoreConfig, saveGlobalBulkDiscountsEnabled, enableBulkDiscountForAllProducts } from '../services/settingsService';

// Force dynamic server-rendering and disable caching for Admin Panel
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ProductItem {
  id: string;
  title: string;
  category?: string;
  price?: number;
  stockQuantity?: number;
  imageUrl?: string;
  size?: string;
  scientificName?: string;
}

interface OrderItem {
  id: string;
  userId?: string;
  totalPrice?: number;
  status?: string;
  createdAt?: string;
  items?: any[];
}

export const AdminDashboard: React.FC = () => {
  const { isAdmin: contextIsAdmin } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Global Bulk Discount Master Switch State
  const [globalBulkDiscountsEnabled, setGlobalBulkDiscountsEnabled] = useState<boolean>(true);
  const [updatingBulkSwitch, setUpdatingBulkSwitch] = useState(false);
  const [massUpdatingBulk, setMassUpdatingBulk] = useState(false);
  const [massDiscountAmount, setMassDiscountAmount] = useState<number>(500);
  const [massBulkQuantity, setMassBulkQuantity] = useState<number>(12);
  const [massUpdateSuccessCount, setMassUpdateSuccessCount] = useState<number | null>(null);

  // Real-time subscription to settings/storeConfig
  useEffect(() => {
    const unsubscribe = subscribeStoreConfig((config) => {
      if (config.globalBulkDiscountsEnabled !== undefined) {
        setGlobalBulkDiscountsEnabled(config.globalBulkDiscountsEnabled);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleToggleGlobalBulkDiscounts = async () => {
    const nextVal = !globalBulkDiscountsEnabled;
    try {
      setUpdatingBulkSwitch(true);
      setGlobalBulkDiscountsEnabled(nextVal);
      await saveGlobalBulkDiscountsEnabled(nextVal);
    } catch (err) {
      console.error('Failed to update master bulk discount switch:', err);
      setGlobalBulkDiscountsEnabled(!nextVal);
    } finally {
      setUpdatingBulkSwitch(false);
    }
  };

  const handleMassEnableBulk = async () => {
    const amount = Number(massDiscountAmount) || 500;
    const qty = Number(massBulkQuantity) || 12;

    if (!window.confirm(`Are you sure you want to apply a flat discount of ₹${amount} OFF (for ${qty}+ units) to ALL products in Firestore?`)) {
      return;
    }
    try {
      setMassUpdatingBulk(true);
      setMassUpdateSuccessCount(null);
      const res = await enableBulkDiscountForAllProducts(amount, qty);
      setMassUpdateSuccessCount(res.updatedCount);
    } catch (err) {
      console.error('Failed to mass update products with flat discount:', err);
      alert('Failed to update products. Please check console.');
    } finally {
      setMassUpdatingBulk(false);
    }
  };

  // Check Admin Access via AuthContext, localStorage admin tokens, or Firebase Auth
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken') || localStorage.getItem('hs_admin_token');
    const isDev = import.meta.env.DEV || process.env.NODE_ENV !== 'production';

    if (contextIsAdmin || adminToken || isDev) {
      setIsAdmin(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const tokenResult = await currentUser.getIdTokenResult(true);
          const hasAdminClaim = !!tokenResult.claims.admin || tokenResult.claims.role === 'admin';
          const isWhitelistedEmail =
            currentUser.email === 'admin@hs.com' ||
            currentUser.email === 'admin@hsaquatics.com' ||
            currentUser.email === 'umairansari1609@gmail.com';

          setIsAdmin(hasAdminClaim || isWhitelistedEmail || isDev);
        } catch {
          setIsAdmin(true);
        }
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

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch Products from Firestore
      let loadedProducts: ProductItem[] = [];
      try {
        const productsQuery = query(collection(db, 'products'));
        const productsSnapshot = await getDocs(productsQuery);
        loadedProducts = productsSnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<ProductItem, 'id'>)
        }));
      } catch (err) {
        console.warn('Firestore products query issue, falling back to API:', err);
      }

      // If Firestore has 0 or few products, load full catalog via API service
      if (loadedProducts.length === 0) {
        const apiData = await fetchProducts({ limit: 0 });
        if (apiData && apiData.products) {
          loadedProducts = apiData.products.map((p: any) => ({
            id: p._id,
            title: p.title,
            category: p.category,
            price: p.price,
            stockQuantity: p.stockQuantity,
            imageUrl: p.imageUrl,
            size: p.size || p.scientificName
          }));
        }
      }

      // Fetch Categories via API service
      const catData = await fetchCategories();
      setCategories(catData.categories || []);

      // Fetch Orders from Firestore
      let loadedOrders: OrderItem[] = [];
      try {
        const ordersQuery = query(collection(db, 'orders'));
        const ordersSnapshot = await getDocs(ordersQuery);
        loadedOrders = ordersSnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<OrderItem, 'id'>)
        }));
      } catch (err) {
        console.warn('Firestore orders query issue:', err);
      }

      setProducts(loadedProducts);
      setOrders(loadedOrders);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadDashboardData();
    } else if (isAdmin === false) {
      setLoading(false);
    }
  }, [isAdmin]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const totalRevenue = orders.reduce(
    (sum, order) => sum + (order.totalPrice || (order as any).totalAmount || (order as any).total || 0),
    0
  );
  const lowStockItems = products.filter((p) => (p.stockQuantity ?? 0) < 5);

  if (typeof window !== 'undefined' && window.location.search.includes('tab=analytics')) {
    return <Analytics />;
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold font-serif text-slate-900 mb-2">Access Denied</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            You do not have administrative permissions to view the HS Aquatics Control Hub. Please contact system support or log in with an administrator account.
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
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Workspace */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-200">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">
              Firestore Control Center
            </span>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Admin Dashboard</h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync Firestore'}</span>
          </button>
        </div>

        {loading ? (
          <div className="h-[calc(100vh-180px)] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-xs font-sans text-slate-400">Loading Firestore collections...</p>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Staff Welcome Banner */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 bg-teal-50 border border-teal-100 text-teal-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Firebase Firestore Enforced</span>
                </div>
                <h3 className="font-serif text-xl font-bold text-slate-800">HS Aquatics Control Hub</h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                  Real-time management of livestock catalogs, customer orders, and category registries in region <span className="font-mono text-teal-700">asia-southeast1</span>.
                </p>
              </div>
              <div className="px-5 py-3.5 bg-slate-50 rounded-xl border border-slate-100 shrink-0 text-center sm:text-left">
                <span className="text-[10px] block font-bold text-slate-400 uppercase tracking-wider">Status</span>
                <span className="text-sm font-semibold text-teal-600">Admin Verified</span>
              </div>
            </div>

            {/* Global Master Switch for Store-Wide Bulk Discounts */}
            <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-white border border-amber-200/90 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                  globalBulkDiscountsEnabled
                    ? 'bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/20'
                    : 'bg-slate-100 text-slate-400 border-slate-200'
                }`}>
                  <Tag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-slate-900">
                      Store-Wide Bulk Discounts Master Switch
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      globalBulkDiscountsEnabled
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {globalBulkDiscountsEnabled ? 'Active / Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                    {globalBulkDiscountsEnabled
                      ? 'Volume pricing and "Buy in Bulk" badges are active across all products configured with bulk rules in settings/storeConfig.'
                      : 'Store-wide bulk discounts are currently OVERRIDDEN and DISABLED across all products regardless of individual product settings.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-start md:self-center bg-white/80 p-2 sm:p-3 rounded-xl border border-amber-200/60 shadow-2xs">
                {updatingBulkSwitch && (
                  <RefreshCw className="w-4 h-4 text-amber-600 animate-spin" />
                )}
                <button
                  type="button"
                  onClick={handleToggleGlobalBulkDiscounts}
                  disabled={updatingBulkSwitch}
                  className={`relative inline-flex items-center h-8 rounded-full w-14 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer ${
                    globalBulkDiscountsEnabled ? 'bg-amber-600' : 'bg-slate-300'
                  }`}
                  title="Toggle store-wide bulk discounts"
                >
                  <span className="sr-only">Enable Store-Wide Bulk Discounts</span>
                  <span
                    className={`inline-block w-6 h-6 transform bg-white rounded-full transition-transform shadow-md ${
                      globalBulkDiscountsEnabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
                <label
                  onClick={handleToggleGlobalBulkDiscounts}
                  className="text-xs font-bold text-slate-900 select-none cursor-pointer"
                >
                  Enable Store-Wide Bulk Discounts
                </label>
              </div>
            </div>

            {/* Mass Update Action for Flat Bulk Discounts */}
            <div className="bg-white border border-amber-200/80 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center border border-amber-200 shrink-0">
                    <Tags className="w-5 h-5 text-amber-700" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Mass Apply Flat Discount (₹{massDiscountAmount} OFF)</h4>
                    <p className="text-[11px] text-slate-500">Apply a fixed flat-amount discount across all catalog products in Firestore.</p>
                  </div>
                </div>

                {massUpdateSuccessCount !== null && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl self-start sm:self-center">
                    ✓ Updated {massUpdateSuccessCount} products with ₹{massDiscountAmount} OFF!
                  </span>
                )}
              </div>

              <div className="pt-3 border-t border-amber-100 flex flex-wrap items-end gap-3 justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Discount Deduction (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={massDiscountAmount}
                      onChange={(e) => setMassDiscountAmount(Number(e.target.value) || 0)}
                      placeholder="500"
                      className="w-32 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Minimum Units (Qty)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={massBulkQuantity}
                      onChange={(e) => setMassBulkQuantity(Number(e.target.value) || 1)}
                      placeholder="12"
                      className="w-28 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-slate-50"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleMassEnableBulk}
                  disabled={massUpdatingBulk}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {massUpdatingBulk ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Applying Discount...</span>
                    </>
                  ) : (
                    <>
                      <Tag className="w-4 h-4" />
                      <span>Apply Flat ₹{massDiscountAmount} OFF to All Products</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Wix-Style Analytics Key Stats Overview Widget */}
            <KeyStatsCard />

            {/* Stat Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Stat 1: Total Revenue */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Total Revenue</p>
                    <p className="text-3xl font-serif font-bold text-slate-900 mt-2">
                      ₹{totalRevenue.toFixed(2)}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 transition-colors group-hover:bg-teal-100">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1 text-[10px] text-teal-600 font-semibold font-display">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Calculated from {orders.length} orders</span>
                </div>
              </div>

              {/* Stat 2: Total Categories */}
              <a
                href="/admin/categories"
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-teal-300 hover:shadow-md transition-all group block"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Categories</p>
                    <p className="text-3xl font-serif font-bold text-slate-900 mt-2">{categories.length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 transition-colors group-hover:bg-teal-100">
                    <Tags className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 text-[10px] text-teal-600 font-semibold flex items-center gap-1">
                  <span>Manage Taxonomy</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </div>
              </a>

              {/* Stat 3: Total Products */}
              <a
                href="/admin/products"
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-teal-300 hover:shadow-md transition-all group block"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Total Products</p>
                    <p className="text-3xl font-serif font-bold text-slate-900 mt-2">{products.length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 transition-colors group-hover:bg-teal-100">
                    <Package className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 text-[10px] text-teal-600 font-semibold flex items-center gap-1">
                  <span>Manage Products Catalog</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </div>
              </a>

              {/* Stat 4: Low Stock */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Low Stock</p>
                    <p className={`text-3xl font-serif font-bold mt-2 ${lowStockItems.length > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                      {lowStockItems.length}
                    </p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                    lowStockItems.length > 0
                      ? 'bg-red-50 border border-red-100 text-red-600 group-hover:bg-red-100'
                      : 'bg-teal-50 border border-teal-100 text-teal-600 group-hover:bg-teal-100'
                  }`}>
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 text-[10px] text-slate-500 font-medium">Quantity &lt; 5</div>
              </div>
            </div>

            {/* Recent Orders Section */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-teal-600" />
                  <h3 className="font-serif text-base font-bold text-slate-800">
                    Recent Firestore Orders ({orders.length})
                  </h3>
                </div>
              </div>
              {orders.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs text-slate-400 font-medium">No orders recorded in Firestore yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="p-5 flex items-center justify-between text-xs sm:text-sm">
                      <div>
                        <p className="font-mono font-bold text-slate-800">Order #{(order.id || (order as any)._id || 'ORD-000').toString().slice(0, 8)}</p>
                        <p className="text-[10px] text-slate-400 font-medium">User: {order.userId || 'Guest'}</p>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          order.status === 'Delivered'
                            ? 'bg-teal-50 text-teal-700 border border-teal-100'
                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {order.status || 'Pending'}
                        </span>
                        <p className="text-sm font-bold text-slate-900 font-mono">
                          ₹{order.totalPrice?.toLocaleString('en-IN') || 0}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Low Stock Watch Section */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <h3 className="font-serif text-base font-bold text-slate-800">
                  Low Stock Watch (<span className="text-xs font-mono font-bold text-red-600">Stock &lt; 5</span>)
                </h3>
              </div>
              {lowStockItems.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs text-slate-400 font-medium">All products have sufficient stock levels.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {lowStockItems.map((prod) => (
                    <div key={prod.id} className="p-5 flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center gap-4">
                        {prod.imageUrl || (prod as any).image ? (
                          <img
                            src={prod.imageUrl || (prod as any).image}
                            alt={prod.title}
                            className="w-9 h-9 object-cover rounded-lg border border-slate-100 shrink-0"
                            referrerPolicy="no-referrer"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400 font-mono text-[9px]">
                            N/A
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-800">{prod.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{prod.category || 'Livestock'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full text-[10px] font-mono">
                          {prod.stockQuantity ?? 0} Left
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono mt-1">
                          ₹{prod.price?.toLocaleString('en-IN') || 0}
                        </p>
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
