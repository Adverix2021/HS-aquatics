import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import ProductTable from '../components/ProductTable';
import ProductFormModal from '../components/ProductFormModal';

// Aggressive cache-busting for Admin Products view
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  size?: string;
  scientificName?: string;
  stockQuantity: number;
  imageUrl: string;
  liveArrivalGuarantee: boolean;
}

export const AdminProducts: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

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
              Create, edit, and manage HS Aquatics specimens. All changes auto-sync live to the storefront.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Firestore Sync Active
            </span>
          </div>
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
