import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import {
  Settings,
  Truck,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  FileText,
  Zap,
  RotateCcw,
  ShieldCheck,
  Info
} from 'lucide-react';
import {
  fetchStoreConfig,
  saveGlobalShippingPolicy,
  applyGlobalShippingPolicyToAllProducts,
  syncAllCatalogToFirestore,
  DEFAULT_SHIPPING_POLICY
} from '../services/settingsService';
import AdminMigrationTool from '../components/AdminMigrationTool';

// Aggressive cache-busting for Admin Settings view
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function AdminSettings() {
  const [shippingPolicy, setShippingPolicy] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Bulk sync utility states
  const [syncing, setSyncing] = useState(false);
  const [showSyncConfirm, setShowSyncConfirm] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  // Load initial settings on mount
  useEffect(() => {
    async function loadConfig() {
      try {
        setLoading(true);
        const config = await fetchStoreConfig();
        setShippingPolicy(config.globalShippingPolicy || DEFAULT_SHIPPING_POLICY);
      } catch (err) {
        console.error('Failed to load store settings:', err);
        setErrorMessage('Failed to load settings from Firestore.');
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSaveSuccess(false);

    if (!shippingPolicy.trim()) {
      setErrorMessage('Shipping policy content cannot be empty.');
      return;
    }

    try {
      setSaving(true);
      await saveGlobalShippingPolicy(shippingPolicy.trim());
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      console.error('Error saving shipping policy:', err);
      setErrorMessage(err.message || 'Failed to save settings to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = () => {
    if (confirm('Reset shipping policy box to default template text?')) {
      setShippingPolicy(DEFAULT_SHIPPING_POLICY);
    }
  };

  const [syncingFull, setSyncingFull] = useState(false);
  const [showFullSyncConfirm, setShowFullSyncConfirm] = useState(false);

  const handleExecuteBulkSync = async () => {
    setShowSyncConfirm(false);
    setSyncResult(null);
    setErrorMessage(null);

    if (!shippingPolicy.trim()) {
      setErrorMessage('Please save a valid global shipping policy before syncing to products.');
      return;
    }

    try {
      setSyncing(true);
      // First save master policy to settings/storeConfig
      await saveGlobalShippingPolicy(shippingPolicy.trim());
      
      // Then batch update all products
      const result = await applyGlobalShippingPolicyToAllProducts(shippingPolicy.trim());
      setSyncResult(`Successfully updated ${result.updatedCount} product document(s) in Firestore!`);
    } catch (err: any) {
      console.error('Error performing bulk policy sync:', err);
      setErrorMessage(err.message || 'Failed to bulk sync products in Firestore.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncFullCatalog = async () => {
    setShowFullSyncConfirm(false);
    setSyncResult(null);
    setErrorMessage(null);

    try {
      setSyncingFull(true);
      const result = await syncAllCatalogToFirestore();
      if (result.errorCount > 0) {
        setErrorMessage(`Synced ${result.updatedCount} products, but encountered errors on ${result.errorCount} items.`);
      } else {
        setSyncResult(`Successfully pushed all ${result.updatedCount} catalog products to Firestore!`);
      }
    } catch (err: any) {
      console.error('Error performing full catalog sync:', err);
      setErrorMessage(err.message || 'Failed to sync catalog products to Firestore.');
    } finally {
      setSyncingFull(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        
        {/* Top Header Bar */}
        <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400 mb-1">
              <Settings className="w-4 h-4 text-teal-400" />
              <span>Store Administration & Policy HQ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Global Store Settings
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Configure universal shipping policies, fallback templates, and bulk sync product configurations in Firestore.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs text-slate-300 self-start sm:self-auto font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Document: <strong className="text-white">settings/storeConfig</strong></span>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-300 rounded-2xl text-xs flex items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-red-400 hover:text-white font-bold p-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {saveSuccess && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-2xl text-xs flex items-center gap-2.5 animate-in fade-in duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">
              Global Shipping Policy saved successfully to <code className="font-mono bg-slate-950 px-1.5 py-0.5 rounded text-emerald-300">settings/storeConfig</code>!
            </span>
          </div>
        )}

        {syncResult && (
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 text-blue-300 rounded-2xl text-xs flex items-center gap-2.5 animate-in fade-in duration-200">
            <Zap className="w-5 h-5 text-blue-400 shrink-0" />
            <span className="font-semibold">{syncResult}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-teal-400 animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Fetching global configuration from Firestore...</p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* SECTION 1: Global Store Policies */}
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-serif font-bold text-white">Global Store Policies</h2>
                    <p className="text-xs text-slate-400">
                      Master policy configuration stored in <code className="font-mono text-teal-300 bg-slate-900 px-1 py-0.5 rounded">settings/storeConfig.globalShippingPolicy</code>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-300 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 transition-all cursor-pointer"
                  title="Reset policy field to standard template"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Template</span>
                </button>
              </div>

              {/* Info Banner */}
              <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
                <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">Automatic Frontend Fallback Architecture:</p>
                  <p className="text-slate-400 leading-relaxed">
                    When a buyer views any product on the public shop, the website checks if <code className="font-mono text-teal-300">product.shippingPolicy</code> is specified for that specific item. If it is blank or undefined, this Default Global Shipping Policy is rendered automatically.
                  </p>
                </div>
              </div>

              {/* Policy Editor Form */}
              <form onSubmit={handleSavePolicy} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center justify-between">
                    <span>Default Global Shipping Policy *</span>
                    <span className="text-slate-500 font-mono text-[10px] lowercase">{shippingPolicy.length} characters</span>
                  </label>
                  <textarea
                    rows={12}
                    value={shippingPolicy}
                    onChange={(e) => setShippingPolicy(e.target.value)}
                    placeholder="Enter default global shipping policy, DOA claims, packaging guidelines..."
                    className="w-full bg-slate-900 border border-slate-700 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 rounded-xl p-4 text-xs font-mono text-slate-100 leading-relaxed outline-none transition-all placeholder:text-slate-600 resize-y"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{saving ? 'Saving to Firestore...' : 'Save Policy Settings'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* SECTION 2: Admin Bulk Sync Utility */}
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="flex items-center gap-3 border-b border-slate-700/60 pb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-serif font-bold text-white">Bulk Product Policy Sync Utility</h2>
                  <p className="text-xs text-slate-400">
                    Propagate the master policy to all existing products in the catalog
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4 space-y-2 text-xs text-slate-300">
                <p className="font-semibold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>One-Click Catalog Synchronization</span>
                </p>
                <p className="text-slate-400 leading-relaxed">
                  Clicking the button below will execute a atomic Firestore <code className="font-mono text-blue-300">writeBatch()</code> operation. This overwrites the <code className="font-mono text-blue-300">shippingPolicy</code> field for <strong>every single document</strong> in your <code className="font-mono text-blue-300">products</code> collection with the current text above.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowSyncConfirm(true)}
                  disabled={syncing || !shippingPolicy.trim()}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg hover:shadow-blue-900/30 cursor-pointer disabled:opacity-50 min-h-[44px]"
                >
                  {syncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  <span>Apply Global Policy to All Existing Products</span>
                </button>
              </div>
            </div>

            {/* SECTION 3: Full Hardcoded Catalog Sync */}
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl border-t-4 border-t-purple-500">
              <div className="flex items-center gap-3 border-b border-slate-700/60 pb-4">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-serif font-bold text-white">Full Database Product Initialization</h2>
                  <p className="text-xs text-slate-400">
                    Push all hardcoded products from local <code className="font-mono text-purple-300">catalog.ts</code> into Firebase database
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4 space-y-2 text-xs text-slate-300">
                <p className="font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                  <span>Sync all static frontend products to Backend</span>
                </p>
                <p className="text-slate-400 leading-relaxed">
                  Run this utility if your admin product table is empty but the storefront is showing items, or if you want to explicitly hydrate the backend Firestore database with all the static data (names, prices, sizes, stock levels) currently stored in the frontend codebase.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowFullSyncConfirm(true)}
                  disabled={syncingFull}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg hover:shadow-purple-900/30 cursor-pointer disabled:opacity-50 min-h-[44px]"
                >
                  {syncingFull ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  <span>Push Frontend Catalog to Backend</span>
                </button>
              </div>
            </div>

            {/* SECTION 4: Danger Zone - Database Migrations */}
            <AdminMigrationTool />

          </div>
        )}

      </main>

      {/* CONFIRMATION MODAL FOR BULK SYNC */}
      {showSyncConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setShowSyncConfirm(false)}
          />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 z-10 space-y-4 text-center my-auto shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
              <Zap className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-lg font-bold text-white">Confirm Policy Sync?</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you sure you want to update <strong>all existing products</strong> in the Firestore catalog?
                This will set their <code className="font-mono text-teal-300">shippingPolicy</code> field to match your current Master Global Policy.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-3">
              <button
                onClick={() => setShowSyncConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteBulkSync}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md"
              >
                Yes, Update Policies
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL FOR FULL CATALOG HYDRATION */}
      {showFullSyncConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setShowFullSyncConfirm(false)}
          />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 z-10 space-y-4 text-center my-auto shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-lg font-bold text-white">Push All Products to Database?</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you sure you want to run the full catalog synchronization? This will iterate through all locally hardcoded products and push them into your live Firebase Database. This operation may take several seconds.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-3">
              <button
                onClick={() => setShowFullSyncConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSyncFullCatalog}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md"
              >
                Yes, Sync to Firebase
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
