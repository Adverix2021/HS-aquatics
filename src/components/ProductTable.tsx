import React, { useState, useEffect } from 'react';
import { fetchProducts, subscribeProducts, fetchCategories, createProduct } from '../services/api';
import { Edit2, Trash2, Search, Filter, ChevronLeft, ChevronRight, AlertTriangle, Plus, RefreshCw, Copy, Loader2, CheckCircle2 } from 'lucide-react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Product {
  _id: string;
  title: string;
  description: string;
  careGuide?: string;
  shippingPolicy?: string;
  price: number;
  category: string;
  categories?: string[];
  size?: string;
  scientificName?: string;
  stockQuantity: number;
  imageUrl: string;
  liveArrivalGuarantee: boolean;
}

interface ProductTableProps {
  onEditProduct: (product: Product) => void;
  onAddProduct: () => void;
  refreshTrigger: number;
}

export const ProductTable: React.FC<ProductTableProps> = ({ onEditProduct, onAddProduct, refreshTrigger }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  // Filtering & Pagination State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [loading, setLoading] = useState(true);

  // Deletion Confirmation State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState<string>('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Duplication State
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts({ limit: 0 });
      setProducts(data.products || []);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data.categories || []);
    } catch (err) {
      console.error('Error loading filter categories:', err);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    setLoading(true);
    // Real-time Firestore Sync using onSnapshot
    const unsubscribe = subscribeProducts(
      { limit: 0 },
      (data) => {
        setProducts(data.products || []);
        setLoading(false);
      },
      (err) => {
        console.error('Real-time subscription error, falling back to manual fetch:', err);
        loadProducts();
      }
    );

    // Cleanup function to unsubscribe listener and prevent memory leaks
    return () => {
      unsubscribe();
    };
  }, [refreshTrigger]);

  // 1. Safe State Handlers: ensure string values are set, not raw objects
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ?? '';
    setSearchTerm(value);
    setPage(1); // Reset to first page when filtering
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    // Ensure the state is set to a string (e.target.value or category name) and NOT a raw object
    const value = typeof e.target.value === 'string' ? e.target.value : ((e.target.value as any)?.name ?? 'All');
    setSelectedCategory(value || 'All');
    setPage(1); // Reset to first page when filtering
  };

  const handleCategoryTabSelect = (catName: string) => {
    setSelectedCategory(catName || 'All');
    setPage(1);
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  // 2. 100% Null-Safe Search & Category Filter Computation
  const filteredProducts = React.useMemo(() => {
    const safeSearchTerm = (searchTerm ?? '').toLowerCase().trim();

    return products.filter((product: any) => {
      // Safe Search Term Matching across name, title, scientificName, metadata, category
      const nameMatches = (product?.name ?? '').toLowerCase().includes(safeSearchTerm);
      const titleMatches = (product?.title ?? '').toLowerCase().includes(safeSearchTerm);
      const sciMatches = (product?.scientificName ?? '').toLowerCase().includes(safeSearchTerm);
      const catMatches = (product?.category ?? '').toLowerCase().includes(safeSearchTerm);
      const metaMatches = (product?.metadata ?? '').toLowerCase().includes(safeSearchTerm);

      const matchesSearch = !safeSearchTerm || nameMatches || titleMatches || sciMatches || catMatches || metaMatches;

      // Safe Category Matching
      const productCategory = product?.category ?? '';
      const productCategories = Array.isArray(product?.categories) ? product.categories : [];

      const isAll = !selectedCategory || selectedCategory === 'All' || selectedCategory === '';
      const directMatch = productCategory === selectedCategory;
      const caseMatch = productCategory.toLowerCase() === selectedCategory.toLowerCase();
      const subcategoryMatch = productCategories.some((c: string) => (c ?? '').toLowerCase() === selectedCategory.toLowerCase());

      // Broad group aliases for standard aquatic store sections
      let groupMatch = false;
      if (selectedCategory.toLowerCase() === 'fish') {
        const nonFish = ['plants', 'equipment', 'merchandise', 'shrimps', 'snails'];
        const catLower = productCategory.toLowerCase();
        groupMatch = !nonFish.includes(catLower) && !productCategories.some((c: string) => nonFish.includes((c ?? '').toLowerCase()));
      } else if (selectedCategory.toLowerCase() === 'plants') {
        const plantCats = ['plants', 'rare', 'anubias', 'carpeting', 'ferns', 'moss', 'stem', 'rare stem'];
        groupMatch = plantCats.includes(productCategory.toLowerCase()) || productCategories.some((c: string) => plantCats.includes((c ?? '').toLowerCase()));
      } else if (selectedCategory.toLowerCase() === 'merchandise') {
        const merchCats = ['merchandise', 'tools', 'apparel'];
        groupMatch = merchCats.includes(productCategory.toLowerCase()) || productCategories.some((c: string) => merchCats.includes((c ?? '').toLowerCase()));
      } else if (selectedCategory.toLowerCase() === 'equipment') {
        const eqCats = ['equipment', 'lighting', 'filtration', 'enclosures', 'co2'];
        groupMatch = eqCats.includes(productCategory.toLowerCase()) || productCategories.some((c: string) => eqCats.includes((c ?? '').toLowerCase()));
      }

      const matchesCategory = isAll || directMatch || caseMatch || subcategoryMatch || groupMatch;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Derived Pagination from filtered list
  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, limit === 0 ? 1 : Math.ceil(totalCount / limit));
  const paginatedProducts = React.useMemo(() => {
    if (limit === 0) return filteredProducts;
    const startIndex = (page - 1) * limit;
    return filteredProducts.slice(startIndex, startIndex + limit);
  }, [filteredProducts, page, limit]);

  const initiateDelete = (product: Product) => {
    setConfirmDeleteId(product._id);
    setConfirmDeleteName(product.title);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    
    // Standard window confirmation as requested
    if (!window.confirm(`Are you sure you want to delete "${confirmDeleteName}"? This action cannot be undone.`)) {
      setConfirmDeleteId(null);
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      // Direct Firestore Deletion (Bypassing API routes for resilience)
      console.log(`[Firestore] Deleting document: products/${confirmDeleteId}`);
      await deleteDoc(doc(db, 'products', confirmDeleteId));
      
      // Update local state only after successful deletion as requested
      setProducts((prev) => prev.filter((p) => p._id !== confirmDeleteId && (p as any).id !== confirmDeleteId));
      
      setConfirmDeleteId(null);
      setToastMessage(`Product "${confirmDeleteName}" deleted successfully.`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      console.error('[Delete Error]:', err);
      const errorMsg = err?.message || 'Permission denied or network error. Unable to delete from Firestore.';
      setDeleteError(errorMsg);
      // Explicit window.alert for fatal deletion failures as requested
      window.alert(`CRITICAL: Deletion Failed - ${errorMsg}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleDuplicate = async (product: Product) => {
    setDuplicatingId(product._id);
    setToastMessage(null);
    setDeleteError(null);

    // Strip out _id, id, createdAt, updatedAt, __v to force brand new record generation
    const { _id, id, createdAt, updatedAt, __v, ...rest } = product as any;

    const baseTitle = product.title || (product as any).name || 'Specimen';
    const clonedProduct = {
      ...rest,
      title: `${baseTitle} (Copy)`,
      stockQuantity: 0,
      careGuide: product.careGuide || '',
      shippingPolicy: product.shippingPolicy || '',
      liveArrivalGuarantee: product.liveArrivalGuarantee !== undefined ? Boolean(product.liveArrivalGuarantee) : false,
    };

    console.log("Submitting payload:", clonedProduct);

    try {
      await createProduct(clonedProduct);
      setToastMessage(`Successfully duplicated "${baseTitle}" as "${clonedProduct.title}".`);
      loadProducts();
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err: any) {
      console.error('Duplicate error:', err);
      const msg = err?.message || err?.response?.data?.message || 'Failed to duplicate product.';
      setDeleteError(`Duplicate failed: ${msg}`);
    } finally {
      setDuplicatingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* Success Notification Banner */}
      {toastMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs font-semibold animate-in fade-in duration-200 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Category Filter Tabs Bar */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'All', label: 'All Products' },
          { id: 'Fish', label: 'Fish & Livestock' },
          { id: 'Plants', label: 'Plants' },
          { id: 'Merchandise', label: 'Merchandise' },
          { id: 'Equipment', label: 'Equipment' },
          { id: 'Shrimps', label: 'Shrimps' },
          { id: 'Snails', label: 'Snails' },
        ].map((tab) => {
          const isActive =
            selectedCategory.toLowerCase() === tab.id.toLowerCase() ||
            (tab.id === 'All' && (!selectedCategory || selectedCategory === 'All' || selectedCategory === ''));
          return (
            <button
              key={tab.id}
              onClick={() => handleCategoryTabSelect(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      
      {/* Search & Filter Controls bar */}
      <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex-1 flex flex-col sm:flex-row gap-2.5">
          {/* Search box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search specimens by name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-700 min-h-[42px]"
            />
          </div>

          <div className="flex items-center gap-2.5">
            {/* Category Dropdown */}
            <div className="relative flex-1 sm:w-[160px]">
              <Filter className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans appearance-none transition-all text-slate-600 font-semibold cursor-pointer min-h-[42px]"
              >
                <option value="All">All Categories ({categories.length})</option>
                {categories.map((cat) => {
                  const catName = typeof cat === 'string' ? cat : cat?.name ?? '';
                  const catKey = cat?._id || cat?.id || catName;
                  return (
                    <option key={catKey} value={catName}>
                      {catName}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Page Limit Selector */}
            <div className="relative flex-1 sm:w-[120px]">
              <select
                value={limit}
                onChange={handleLimitChange}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans appearance-none transition-all text-slate-600 font-semibold cursor-pointer bg-white min-h-[42px]"
              >
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
                <option value={0}>Show All ({totalCount})</option>
              </select>
            </div>
          </div>
        </div>

        {/* Add Product Button */}
        <button
          onClick={onAddProduct}
          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer shrink-0 min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Delete Confirmation Alert Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-base font-bold text-slate-800">Confirm Specimen Removal</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Are you absolutely sure you want to remove <strong className="text-slate-800">"{confirmDeleteName}"</strong> from the HS Aquatics database? This action is permanent and cannot be undone.
                </p>
              </div>
            </div>

            {deleteError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                {deleteError}
              </p>
            )}

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                disabled={deleting}
                className="px-4 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <span>Confirm Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Data Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-400">Syncing live catalog specimens...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No products found</p>
            <p className="text-xs text-slate-400">Try loosening your search terms or selecting a different category filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-widest text-slate-400 sticky top-0">
                  <th className="py-4 px-6 w-16 text-center">Image</th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6 text-center">Stock</th>
                  <th className="py-4 px-6 text-right">Price (INR)</th>
                  <th className="py-4 px-6 text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedProducts.map((prod) => {
                  const isLowStock = (prod.stockQuantity ?? 0) < 5;
                  const displayName = prod.title || (prod as any).name || 'Specimen';
                  return (
                    <tr key={prod._id || (prod as any).id} className="hover:bg-slate-50/40 transition-colors text-xs sm:text-sm text-slate-700">
                      
                      {/* Thumbnail Column */}
                      <td className="py-3.5 px-6">
                        <div className="flex justify-center">
                          {prod.imageUrl || (prod as any).image ? (
                            <img
                              src={prod.imageUrl || (prod as any).image}
                              alt={displayName}
                              className="w-10 h-10 rounded-lg border border-slate-100 object-cover bg-slate-50 shadow-sm shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400 font-mono text-[9px] text-center p-0.5">
                              No Image
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Name Column */}
                      <td className="py-3.5 px-6">
                        <div>
                          <p className="font-semibold text-slate-800">{displayName}</p>
                          {(prod.size || prod.scientificName) && (
                            <p className="text-[10px] text-teal-700 font-medium font-mono mt-0.5">Size: {prod.size || prod.scientificName}</p>
                          )}
                        </div>
                      </td>

                      {/* Category Column */}
                      <td className="py-3.5 px-6">
                        <div className="flex flex-wrap gap-1">
                          {(Array.isArray(prod.categories) && prod.categories.length > 0
                            ? prod.categories
                            : [prod.category || 'General']
                          ).map((catName: string, i: number) => (
                            <span key={`${catName}-${i}`} className="bg-slate-100 border border-slate-200/50 text-slate-600 px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase">
                              {catName}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Stock Column */}
                      <td className="py-3.5 px-6 text-center font-mono">
                        <span className={`font-bold ${isLowStock ? 'text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded' : 'text-slate-600'}`}>
                          {prod.stockQuantity ?? 0}
                        </span>
                      </td>

                      {/* Price Column */}
                      <td className="py-3.5 px-6 text-right font-mono font-semibold text-slate-800">
                        {prod.offerPrice && prod.offerPrice < prod.price ? (
                          <div className="flex flex-col items-end">
                            <span className="text-teal-700 font-bold">₹{prod.offerPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            <span className="text-[10px] text-slate-400 line-through">₹{prod.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                          </div>
                        ) : (
                          <span>₹{prod.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        )}
                      </td>

                      {/* Action buttons Column */}
                      <td className="py-3.5 px-6">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onEditProduct(prod)}
                            title="Edit Specimen"
                            className="p-1.5 rounded-lg border border-slate-100 hover:border-teal-200 bg-white text-slate-500 hover:text-teal-600 hover:bg-teal-50/30 transition-all cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(prod)}
                            disabled={duplicatingId === prod._id}
                            title="Duplicate Specimen"
                            className="p-1.5 rounded-lg border border-slate-100 hover:border-blue-200 bg-white text-slate-500 hover:text-blue-600 hover:bg-blue-50/30 transition-all cursor-pointer disabled:opacity-40"
                          >
                            {duplicatingId === prod._id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => initiateDelete(prod)}
                            title="Delete Specimen"
                            className="p-1.5 rounded-lg border border-slate-100 hover:border-red-200 bg-white text-slate-500 hover:text-red-600 hover:bg-red-50/30 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Pagination Controls */}
        {!loading && filteredProducts.length > 0 && (
          <div className="py-4 px-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/30 text-xs text-slate-500">
            <p className="font-medium">
              Showing page <strong className="text-slate-700">{page}</strong> of <strong className="text-slate-700">{totalPages}</strong> ({totalCount} total specimens)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default ProductTable;
