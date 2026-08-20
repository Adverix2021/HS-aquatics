import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { fetchOrders, updateOrderStatus } from '../services/api';
import AdminOrderDetails, {
  AdminOrder as Order,
  getCustomerName,
  getCustomerPhone,
  getCustomerEmail,
  SHIPPING_STATUSES,
  ORDER_STATUSES
} from '../components/AdminOrderDetails';
import {
  ShoppingBag,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Truck
} from 'lucide-react';

// Aggressive cache-busting for Admin Orders view
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export type { AdminOrder as Order } from '../components/AdminOrderDetails';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      let loaded: Order[] = [];

      // 1. Try pulling directly from Firestore
      try {
        const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        loaded = snap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Order, 'id'>)
        }));
      } catch (fsErr) {
        console.warn('Firestore orders read failed/pending rules, trying API fallback...', fsErr);
      }

      // 2. If firestore returned empty or failed, fetch via backend API endpoint
      if (loaded.length === 0) {
        try {
          const apiData = await fetchOrders();
          if (apiData && Array.isArray(apiData.orders) && apiData.orders.length > 0) {
            loaded = apiData.orders;
          }
        } catch (apiErr) {
          console.warn('API orders endpoint returned error/empty', apiErr);
        }
      }

      // 3. If still empty, keep loaded empty
      setOrders(loaded);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setErrorMessage('Failed to load order history.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    setErrorMessage(null);

    try {
      // 1. Update in Firestore
      try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, {
          status: newStatus,
          updatedAt: new Date().toISOString()
        });
      } catch (fsErr) {
        console.warn('Firestore update failed, falling back to API update', fsErr);
      }

      // 2. Call backend API
      await updateOrderStatus(orderId, newStatus);

      // 3. Update local state
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
      );

      showToast(`Order #${orderId.slice(0, 8)} status updated to "${newStatus}"!`);
    } catch (err: any) {
      console.error('Error updating status:', err);
      setErrorMessage(err.message || 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter & Search Logic
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = !statusFilter || (order.status || 'Payment Received').toLowerCase() === (statusFilter ?? '').toLowerCase();
    
    const searchLower = (search ?? '').toLowerCase().trim();
    const cName = (getCustomerName(order) ?? '').toLowerCase();
    const cEmail = (getCustomerEmail(order) ?? '').toLowerCase();
    const cPhone = (getCustomerPhone(order) ?? '').toLowerCase();
    const orderIdStr = (order.id || '').toLowerCase();
    const payIdStr = (order.paymentId || '').toLowerCase();

    const matchesSearch =
      !searchLower ||
      orderIdStr.includes(searchLower) ||
      cName.includes(searchLower) ||
      cEmail.includes(searchLower) ||
      cPhone.includes(searchLower) ||
      payIdStr.includes(searchLower);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Persistent Left Navigation */}
      <Sidebar />

      {/* Main Workspace */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10">
        
        {/* Header Block */}
        <div className="pb-6 border-b border-slate-200 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">
              Transaction Oversight
            </span>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Order Management</h1>
            <p className="text-xs text-slate-500 mt-1">
              Verify Razorpay payments, monitor customer fulfillment stages, and update shipment dispatch statuses.
            </p>
          </div>
          
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="self-start sm:self-center flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync Orders'}</span>
          </button>
        </div>

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 bg-teal-900 text-white px-5 py-3.5 rounded-xl shadow-xl flex items-center gap-3 text-xs font-semibold animate-bounce">
            <CheckCircle2 className="w-4 h-4 text-teal-300" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-3 shadow-sm">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Order ID, customer name, email, or payment ID..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans text-slate-800"
              />
            </div>

            {/* Status Dropdown Filter */}
            <div className="relative min-w-[180px]">
              <Filter className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans appearance-none text-slate-700 font-semibold cursor-pointer"
              >
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Orders List / Cards */}
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-400 font-medium">Fetching orders from Firestore database...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center space-y-3">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-serif text-base font-bold text-slate-700">No Orders Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No transactions match your search or filter parameters. Try clearing the filters to view all orders.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <AdminOrderDetails
                key={order.id}
                order={order}
                onOrderUpdated={(updated) =>
                  setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
                }
              />
            ))}
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminOrders;
