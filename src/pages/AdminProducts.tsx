import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import ProductTable from '../components/ProductTable';
import ProductFormModal from '../components/ProductFormModal';
import { Send, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  scientificName?: string;
  stockQuantity: number;
  imageUrl: string;
  liveArrivalGuarantee: boolean;
}

export const AdminProducts: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  // Revalidation / Deploy Webhook state
  const [webhookUrl, setWebhookUrl] = useState(localStorage.getItem('hs_deploy_webhook_url') || '');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleFormSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleSaveWebhook = (url: string) => {
    setWebhookUrl(url);
    localStorage.setItem('hs_deploy_webhook_url', url);
  };

  const handleTriggerPublish = async () => {
    if (!webhookUrl.trim()) {
      setPublishStatus({
        type: 'error',
        message: 'Real-Time Sync is active by default via Firestore onSnapshot! If you also use a static build platform (e.g., Vercel/Netlify), enter your Deploy Webhook URL below.',
      });
      return;
    }

    setIsPublishing(true);
    setPublishStatus({ type: null, message: '' });

    try {
      await fetch(webhookUrl.trim(), { method: 'POST' });
      setPublishStatus({
        type: 'success',
        message: 'Publish signal sent successfully! Your live static site build has been triggered.',
      });
    } catch (err: any) {
      console.error('Webhook publish error:', err);
      setPublishStatus({
        type: 'error',
        message: `Failed to trigger webhook: ${err?.message || 'Network error'}. Check console or CORS settings.`,
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Workspace */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10">
        {/* Header Block */}
        <div className="pb-6 border-b border-slate-200 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">
              Livestock & Equipment CMS
            </span>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Manage Products</h1>
            <p className="text-xs text-slate-500 mt-1">
              Changes auto-sync in real-time to the public storefront via Firestore <code className="bg-slate-200 px-1 py-0.5 rounded text-[10px]">onSnapshot</code> listeners.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Firestore Sync Active
            </span>
          </div>
        </div>

        {/* Deploy Webhook / Revalidation Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm mb-8 space-y-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-600" />
                Publish Changes to Live Site (Static Deploy Webhook)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                The storefront updates automatically in real-time. If you host a static build (SSG) on Vercel/Netlify, trigger a build below.
              </p>
            </div>

            <button
              onClick={handleTriggerPublish}
              disabled={isPublishing}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 active:bg-black text-white text-xs font-semibold rounded-xl shadow transition flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isPublishing ? 'Publishing Signal...' : 'Publish Changes to Live Site'}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="url"
              placeholder="Deploy Webhook URL (e.g. https://api.vercel.com/v1/integrations/deploy/...)"
              value={webhookUrl}
              onChange={(e) => handleSaveWebhook(e.target.value)}
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-slate-50/50"
            />
          </div>

          {publishStatus.message && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                publishStatus.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {publishStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              )}
              <span>{publishStatus.message}</span>
            </div>
          )}
        </div>

        {/* Dynamic Specimen Table */}
        <ProductTable
          onEditProduct={handleEditProduct}
          onAddProduct={handleAddProduct}
          refreshTrigger={refreshTrigger}
        />

        {/* Create / Edit Form Popup Overlay */}
        <ProductFormModal
          isOpen={isModalOpen}
          product={selectedProduct}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleFormSuccess}
        />
      </main>
    </div>
  );
};

export default AdminProducts;
