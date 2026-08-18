import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import {
  Ticket,
  Plus,
  Search,
  Tag,
  Calendar,
  Layers,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  Sparkles,
  TrendingUp,
  Filter,
  RefreshCw,
  Info
} from 'lucide-react';
import {
  Coupon,
  subscribeCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
} from '../services/couponService';

// Aggressive cache-busting for Admin Coupons view
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Expired' | 'Disabled'>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed_amount',
    discountValue: 10,
    usageLimit: '' as string | number,
    expiryDate: '',
    status: 'Active' as 'Active' | 'Disabled',
    tags: ''
  });

  // Copy Feedback State
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Delete Confirmation State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Real-time Firestore subscription
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeCoupons(
      (data) => {
        setCoupons(data);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching coupons:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleOpenCreateModal = () => {
    setEditingCoupon(null);
    setFormData({
      name: '',
      code: '',
      discountType: 'percentage',
      discountValue: 10,
      usageLimit: '',
      expiryDate: '',
      status: 'Active',
      tags: 'Summer, Promo'
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    
    // Format ISO date to YYYY-MM-DD for date input
    let formattedDate = '';
    if (coupon.expiryDate) {
      const d = new Date(coupon.expiryDate);
      if (!isNaN(d.getTime())) {
        formattedDate = d.toISOString().split('T')[0];
      }
    }

    setFormData({
      name: coupon.name,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      usageLimit: coupon.usageLimit !== null && coupon.usageLimit !== undefined ? coupon.usageLimit : '',
      expiryDate: formattedDate,
      status: coupon.status === 'Disabled' ? 'Disabled' : 'Active',
      tags: Array.isArray(coupon.tags) ? coupon.tags.join(', ') : ''
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!formData.name.trim()) {
      setModalError('Please enter a coupon name.');
      return;
    }
    if (!formData.code.trim()) {
      setModalError('Please enter a promo code.');
      return;
    }
    if (Number(formData.discountValue) <= 0) {
      setModalError('Discount value must be greater than 0.');
      return;
    }

    // Process Tags
    const tagsArray = formData.tags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      setModalLoading(true);

      if (editingCoupon && editingCoupon.id) {
        await updateCoupon(editingCoupon.id, {
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          discountType: formData.discountType,
          discountValue: Number(formData.discountValue),
          usageLimit: formData.usageLimit !== '' ? Number(formData.usageLimit) : null,
          expiryDate: formData.expiryDate ? formData.expiryDate : null,
          status: formData.status,
          tags: tagsArray
        });
      } else {
        await createCoupon({
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          discountType: formData.discountType,
          discountValue: Number(formData.discountValue),
          usageLimit: formData.usageLimit !== '' ? Number(formData.usageLimit) : null,
          expiryDate: formData.expiryDate ? formData.expiryDate : null,
          status: formData.status,
          tags: tagsArray
        });
      }

      setIsModalOpen(false);
    } catch (err: any) {
      console.error('Error saving coupon:', err);
      setModalError(err.message || 'Failed to save coupon. Please check your inputs.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCoupon(id);
      setDeletingId(null);
    } catch (err) {
      console.error('Failed to delete coupon:', err);
      alert('Failed to delete coupon. Please try again.');
    }
  };

  const handleToggleStatus = async (coupon: Coupon) => {
    if (!coupon.id) return;
    const nextStatus = coupon.status === 'Active' ? 'Disabled' : 'Active';
    try {
      await updateCoupon(coupon.id, { status: nextStatus });
    } catch (err) {
      console.error('Failed to toggle coupon status:', err);
    }
  };

  // Filter coupons list
  const filteredCoupons = coupons.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.tags && c.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())));

    if (statusFilter === 'All') return matchesSearch;
    return matchesSearch && c.status === statusFilter;
  });

  // Calculate summary metrics
  const totalCouponsCount = coupons.length;
  const activeCouponsCount = coupons.filter((c) => c.status === 'Active').length;
  const totalRedeemedUses = coupons.reduce((sum, c) => sum + (c.uses || 0), 0);

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Dashboard Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto space-y-8">
        
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400 mb-1">
              <Ticket className="w-4 h-4 text-teal-400" />
              <span>Promotions & Marketing HQ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Coupons & Discounts
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Create and manage promo codes, percentage discounts, usage limits, and expiration dates.
            </p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md hover:shadow-teal-900/30 cursor-pointer shrink-0 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Coupon</span>
          </button>
        </div>

        {/* Overview Key Metrics Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span>Total Coupons</span>
              <Ticket className="w-4 h-4 text-teal-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{totalCouponsCount}</div>
            <p className="text-[11px] text-slate-400">Created across all campaigns</p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span>Active Coupons</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">{activeCouponsCount}</div>
            <p className="text-[11px] text-slate-400">Ready for checkout redemption</p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span>Total Redeemed Uses</span>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-blue-400">{totalRedeemedUses}</div>
            <p className="text-[11px] text-slate-400">Successful customer checkouts</p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-800/40 p-3 rounded-2xl border border-slate-800">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by coupon name, code (e.g. SUMMER20), or tag..."
              className="w-full bg-slate-900 border border-slate-700 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-200 outline-none placeholder:text-slate-500 transition-all"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-700 overflow-x-auto">
            {(['All', 'Active', 'Expired', 'Disabled'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-teal-600 text-white font-bold shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Coupons Table / Empty State */}
        {loading ? (
          <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-teal-400 animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Loading coupon records from Firestore...</p>
          </div>
        ) : filteredCoupons.length === 0 ? (
          /* EMPTY STATE (As requested) */
          <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-12 text-center space-y-4 max-w-lg mx-auto my-8">
            <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto text-teal-400">
              <Ticket className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-white">
                Once you add a coupon, you'll see it here.
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {searchTerm || statusFilter !== 'All'
                  ? 'No coupons match your active filters or search terms. Try clearing search filters.'
                  : 'Create custom promo codes and discounts to incentivize customers during checkout.'}
              </p>
            </div>
            <button
              onClick={handleOpenCreateModal}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Create Your First Coupon</span>
            </button>
          </div>
        ) : (
          /* TABLE LAYOUT */
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-700/80">
                  <tr>
                    <th className="py-3.5 px-4">Coupon Name & Code</th>
                    <th className="py-3.5 px-4">Discount</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Uses / Limit</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Expiry Date</th>
                    <th className="py-3.5 px-4">Tags</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50 text-slate-300">
                  {filteredCoupons.map((coupon) => {
                    const isExpired =
                      coupon.status === 'Expired' ||
                      (coupon.expiryDate && new Date(coupon.expiryDate).getTime() < Date.now());

                    return (
                      <tr key={coupon.id} className="hover:bg-slate-700/30 transition-colors">
                        
                        {/* Name & Code */}
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white text-sm">{coupon.name}</div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="font-mono text-xs font-bold bg-slate-900 border border-teal-500/30 text-teal-300 px-2 py-0.5 rounded tracking-wide">
                              {coupon.code}
                            </span>
                            <button
                              onClick={() => copyToClipboard(coupon.code)}
                              className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                              title="Copy code"
                            >
                              {copiedCode === coupon.code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Discount Value */}
                        <td className="py-3.5 px-4 font-mono font-bold text-white text-sm">
                          {coupon.discountType === 'percentage'
                            ? `${coupon.discountValue}% OFF`
                            : `₹${coupon.discountValue.toFixed(2)} OFF`}
                        </td>

                        {/* Type Badge */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              coupon.discountType === 'percentage'
                                ? 'bg-purple-500/10 border-purple-500/30 text-purple-300'
                                : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                            }`}
                          >
                            {coupon.discountType === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                          </span>
                        </td>

                        {/* Uses / Limit */}
                        <td className="py-3.5 px-4 font-mono">
                          <span className="text-white font-semibold">{coupon.uses || 0}</span>
                          <span className="text-slate-500">
                            / {coupon.usageLimit !== null && coupon.usageLimit !== undefined ? coupon.usageLimit : '∞'}
                          </span>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => handleToggleStatus(coupon)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer border transition-all ${
                              coupon.status === 'Active' && !isExpired
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                                : isExpired
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-slate-700/60 text-slate-400 border-slate-600 hover:bg-slate-700'
                            }`}
                            title="Click to toggle status"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                coupon.status === 'Active' && !isExpired
                                  ? 'bg-emerald-400'
                                  : isExpired
                                  ? 'bg-amber-400'
                                  : 'bg-slate-400'
                              }`}
                            />
                            <span>{isExpired ? 'Expired' : coupon.status}</span>
                          </button>
                        </td>

                        {/* Expiry Date */}
                        <td className="py-3.5 px-4 text-slate-400 text-xs font-mono">
                          {coupon.expiryDate ? (
                            new Date(coupon.expiryDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })
                          ) : (
                            <span className="text-slate-500 italic">No Expiry</span>
                          )}
                        </td>

                        {/* Tags */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1">
                            {coupon.tags && coupon.tags.length > 0 ? (
                              coupon.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="text-[10px] bg-slate-900 text-slate-300 border border-slate-700 px-1.5 py-0.5 rounded"
                                >
                                  #{tag}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-600 text-[10px] italic">—</span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEditModal(coupon)}
                            className="p-1.5 text-slate-400 hover:text-teal-400 hover:bg-slate-700/60 rounded-lg transition-colors cursor-pointer"
                            title="Edit Coupon"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setDeletingId(coupon.id || null)}
                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700/60 rounded-lg transition-colors cursor-pointer"
                            title="Delete Coupon"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* CREATE / EDIT COUPON MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-6 z-10 space-y-5 my-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">
                    {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Set up discount parameters and rules for promo redemption.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message Alert */}
            {modalError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Campaign Name & Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Coupon Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Summer Festival Sale"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Promo Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. SUMMER20"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white font-mono uppercase font-bold outline-none"
                  />
                </div>
              </div>

              {/* Discount Type & Value */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Discount Type *</label>
                  <select
                    value={formData.discountType}
                    onChange={(e) =>
                      setFormData({ ...formData, discountType: e.target.value as any })
                    }
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white outline-none cursor-pointer"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed_amount">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Discount Value ({formData.discountType === 'percentage' ? '%' : '₹'}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={formData.discountValue}
                    onChange={(e) =>
                      setFormData({ ...formData, discountValue: parseFloat(e.target.value) || 0 })
                    }
                    placeholder={formData.discountType === 'percentage' ? '20' : '500'}
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white font-mono font-bold outline-none"
                  />
                </div>
              </div>

              {/* Usage Limit & Expiration Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Usage Limit <span className="text-slate-500 font-normal">(Leave blank for unlimited)</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="e.g. 100"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white font-mono outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Expiry Date <span className="text-slate-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white font-mono outline-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Status & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white outline-none cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Disabled">Disabled</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Tags <span className="text-slate-500 font-normal">(Comma-separated)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="Summer, Special, VIP"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-md"
                >
                  {modalLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{editingCoupon ? 'Save Changes' : 'Create Coupon'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setDeletingId(null)}
          />
          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-6 z-10 space-y-4 text-center my-auto">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-bold text-white">Delete Coupon?</h4>
              <p className="text-xs text-slate-400 mt-1">
                This will permanently delete this coupon record from Firestore. Customers will no longer be able to redeem it.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
