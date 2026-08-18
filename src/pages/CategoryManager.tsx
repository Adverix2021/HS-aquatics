import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchCategories, subscribeCategories, createCategory, updateCategory, deleteCategory } from '../services/api';
import { Plus, Tags, Trash2, Loader2, AlertCircle, RefreshCw, Layers, Search, CheckCircle2, Edit3, X, Save } from 'lucide-react';

// Aggressive cache-busting for Admin Category Manager view
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALL_CATALOG_CATEGORIES = [
  'Angels', 'Gourami', 'Barbs', 'Dollar', 'Corydoras', 'Shrimps', 'Betta',
  'Pleco', 'Flowerhorn', 'Loach', 'Livebearers', 'Apistogramma', 'Goby',
  'Rams', 'Algae Eaters', 'Catfish', 'Killifish', 'Snails', 'Rasbora',
  'Tetra', 'Rainbow', 'Danio', 'Cichlid', 'Equipment', 'Plants'
];

export const CategoryManager: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCareGuide, setNewCareGuide] = useState('');
  const [newShippingPolicy, setNewShippingPolicy] = useState('');
  const [searchFilter, setSearchFilter] = useState('');

  // Editing Category State
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [editName, setEditName] = useState('');
  const [editCareGuide, setEditCareGuide] = useState('');
  const [editShippingPolicy, setEditShippingPolicy] = useState('');
  const [updating, setUpdating] = useState(false);

  // UI State
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Feedback Messages
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data.categories || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Unable to load categories list. Please try syncing again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeCategories(
      (data) => {
        setCategories(data.categories || []);
        setLoading(false);
      },
      (err) => {
        console.error('Real-time categories subscription error, fallback to fetch:', err);
        loadCategories();
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const handleSyncAllCategories = async () => {
    setSyncingAll(true);
    setError(null);
    setSuccess(null);
    try {
      let addedCount = 0;
      const existingNames = new Set(categories.map((c) => c.name.toLowerCase()));
      for (const catName of ALL_CATALOG_CATEGORIES) {
        if (!existingNames.has(catName.toLowerCase())) {
          const payload = { name: catName, careGuide: '', shippingPolicy: '' };
          console.log("Submitting payload:", payload);
          await createCategory(payload);
          addedCount++;
        }
      }
      setSuccess(`Taxonomy sync complete! Added ${addedCount} missing categories. All ${ALL_CATALOG_CATEGORIES.length} catalog categories are now registered.`);
    } catch (err: any) {
      console.error('Sync categories error:', err);
      const code = err?.code ? `[${err.code}] ` : '';
      const msg = `${code}${err?.message || 'Error syncing catalog categories.'}`;
      setError(msg);
      alert(`Category Sync Failed: ${msg}`);
    } finally {
      setSyncingAll(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const name = newCategoryName.trim();
    if (!name) {
      setError('Category name cannot be empty.');
      return;
    }

    const payload = {
      name,
      careGuide: newCareGuide.trim(),
      shippingPolicy: newShippingPolicy.trim()
    };

    console.log("Submitting payload:", payload);

    setAdding(true);
    try {
      await createCategory(payload);
      setNewCategoryName('');
      setNewCareGuide('');
      setNewShippingPolicy('');
      setSuccess(`Category "${name}" successfully registered.`);
    } catch (err: any) {
      console.error('Create category error:', err);
      const code = err?.code ? `[${err.code}] ` : '';
      const msg = `${code}${err?.message || err?.response?.data?.message || 'Failed to create category.'}`;
      setError(msg);
      alert(`Category Save Failed: ${msg}`);
    } finally {
      setAdding(false);
    }
  };

  const handleOpenEditModal = (cat: any) => {
    setEditingCategory(cat);
    setEditName(cat.name || '');
    setEditCareGuide(cat.careGuide || '');
    setEditShippingPolicy(cat.shippingPolicy || '');
    setError(null);
    setSuccess(null);
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    setError(null);
    setSuccess(null);

    const targetId = editingCategory._id || editingCategory.id;
    const payload = {
      name: editName.trim(),
      careGuide: editCareGuide.trim(),
      shippingPolicy: editShippingPolicy.trim()
    };

    console.log("Submitting payload:", payload);

    setUpdating(true);
    try {
      await updateCategory(targetId, payload);
      setSuccess(`Category "${payload.name}" successfully updated.`);
      setEditingCategory(null);
    } catch (err: any) {
      console.error('Update category error:', err);
      const msg = err?.message || err?.response?.data?.message || 'Failed to update category.';
      setError(msg);
      alert(`Category Update Failed: ${msg}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    setError(null);
    setSuccess(null);
    setDeletingId(id);

    try {
      await deleteCategory(id, name);
      setCategories((prev) => prev.filter((c) => c._id !== id && c.id !== id && c.name?.toLowerCase() !== name.toLowerCase()));
      setSuccess(`Category "${name}" successfully deleted.`);
    } catch (err: any) {
      console.error('Delete category error:', err);
      const msg = err?.message || err?.response?.data?.message || `Unable to delete category "${name}".`;
      setError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 lg:p-10">
        
        {/* Header Block */}
        <div className="pb-6 border-b border-slate-200 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">System Taxonomy</span>
              <span className="bg-teal-100 text-teal-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {categories.length} Categories Active
              </span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Manage Categories</h1>
            <p className="text-xs text-slate-500 mt-2">
              Add and maintain catalog organization tags used dynamically across products.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={handleSyncAllCategories}
              disabled={syncingAll}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {syncingAll ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>Sync All 25 Catalog Categories</span>
            </button>
            <button
              onClick={() => {
                setLoading(true);
                loadCategories();
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Info or Action Alerts */}
        {(error || success) && (
          <div className="mb-6 space-y-3">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-start gap-3 shadow-sm">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}
            {success && (
              <div className="p-4 bg-teal-50 border border-teal-100 text-teal-800 text-xs font-semibold rounded-xl flex items-start gap-3 shadow-sm">
                <Layers className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{success}</span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Create Category Form Panel */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm self-start space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Plus className="w-4 h-4 text-teal-600" />
              <h3 className="font-serif text-base font-bold text-slate-800">Add New Category</h3>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Category Name
                </label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Angels, Betta, Cichlid, Plants"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Care Guide (Water Parameters, Tank Setup, Diet)
                </label>
                <textarea
                  value={newCareGuide}
                  onChange={(e) => setNewCareGuide(e.target.value)}
                  placeholder="Default care guide for specimens in this category..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Shipping Policy (Packing & Guarantee)
                </label>
                <textarea
                  value={newShippingPolicy}
                  onChange={(e) => setNewShippingPolicy(e.target.value)}
                  placeholder="Default shipping policy for specimens in this category..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={adding}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer disabled:opacity-75"
              >
                {adding ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Adding category...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Register Category</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Categories Grid/List Panel */}
          <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Tags className="w-4 h-4 text-teal-600" />
                <h3 className="font-serif text-base font-bold text-slate-800">Categories Registry ({filteredCategories.length})</h3>
              </div>

              <div className="relative min-w-[200px]">
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter categories..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-400">Loading taxonomic indexes...</p>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs font-medium">
                No matching categories found. Try clearing search filter or registering one!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredCategories.map((cat) => {
                  const isDeleting = deletingId === cat._id;
                  const hasCareGuide = Boolean(cat.careGuide && cat.careGuide.trim());
                  const hasShippingPolicy = Boolean(cat.shippingPolicy && cat.shippingPolicy.trim());

                  return (
                    <div
                      key={cat._id || cat.id}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-4 hover:border-slate-300 hover:bg-slate-50/80 transition-all"
                    >
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Tags className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                          <span className="text-xs font-semibold text-slate-800 truncate">{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {hasCareGuide ? (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-teal-100 text-teal-800 rounded">
                              Care Guide Set
                            </span>
                          ) : (
                            <span className="text-[9px] text-slate-400">No Care Guide</span>
                          )}
                          <span className="text-slate-300">•</span>
                          {hasShippingPolicy ? (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">
                              Shipping Policy Set
                            </span>
                          ) : (
                            <span className="text-[9px] text-slate-400">No Policy</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleOpenEditModal(cat)}
                          title={`Edit Care Guide & Policy for "${cat.name}"`}
                          className="p-1.5 rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-white text-slate-600 hover:text-teal-600 transition-all cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat._id || cat.id, cat.name)}
                          disabled={deletingId !== null}
                          title={`Remove "${cat.name}"`}
                          className="p-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-white text-slate-400 hover:text-red-600 transition-all cursor-pointer disabled:opacity-40"
                        >
                          {isDeleting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Edit Category Modal */}
        {editingCategory && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-6 animate-in fade-in zoom-in duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-teal-600" />
                  <h3 className="font-serif text-base font-bold text-slate-800">
                    Edit Category: <span className="text-teal-700">{editingCategory.name}</span>
                  </h3>
                </div>
                <button
                  onClick={() => setEditingCategory(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateCategory} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Category Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-semibold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Care Guide (Water Parameters, Tank Setup, Diet)
                  </label>
                  <textarea
                    value={editCareGuide}
                    onChange={(e) => setEditCareGuide(e.target.value)}
                    placeholder="Enter custom care guide instructions for this category..."
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Shipping Policy (Packing, Dispatch, Guarantee)
                  </label>
                  <textarea
                    value={editShippingPolicy}
                    onChange={(e) => setEditShippingPolicy(e.target.value)}
                    placeholder="Enter custom shipping policy details for this category..."
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-all shadow-sm disabled:opacity-75"
                  >
                    {updating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default CategoryManager;
