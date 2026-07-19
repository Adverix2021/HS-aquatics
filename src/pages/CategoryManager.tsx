import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchCategories, createCategory, deleteCategory } from '../services/api';
import { Plus, Tags, Trash2, Loader2, AlertCircle, RefreshCw, Layers } from 'lucide-react';

export const CategoryManager: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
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
    loadCategories();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const name = newCategoryName.trim();
    if (!name) {
      setError('Category name cannot be empty.');
      return;
    }

    setAdding(true);
    try {
      await createCategory(name);
      setNewCategoryName('');
      setSuccess(`Category "${name}" successfully registered.`);
      loadCategories(); // Reload the list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create category. It may already exist.');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    setError(null);
    setSuccess(null);
    setDeletingId(id);

    try {
      await deleteCategory(id);
      setSuccess(`Category "${name}" successfully deleted.`);
      loadCategories(); // Reload the list
    } catch (err: any) {
      // Handles referenced products warning or other server issues
      setError(err.response?.data?.message || `Unable to delete category "${name}".`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 lg:p-10">
        
        {/* Header Block */}
        <div className="pb-6 border-b border-slate-200 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">System Taxonomy</span>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-1">Manage Categories</h1>
            <p className="text-xs text-slate-500 mt-2">
              Add and maintain catalog organization tags used dynamically across products.
            </p>
          </div>
          <button
            onClick={() => {
              setLoading(true);
              loadCategories();
            }}
            className="self-start sm:self-center flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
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
                  placeholder="e.g. Cichlid, Rainbow, Floating Plants"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 font-semibold"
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
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Tags className="w-4 h-4 text-teal-600" />
              <h3 className="font-serif text-base font-bold text-slate-800">Existing Categories Registry</h3>
            </div>

            {loading ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-400">Loading taxonomic indexes...</p>
              </div>
            ) : categories.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs font-medium">
                No active categories loaded. Try registering one on the left panel!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((cat) => {
                  const isDeleting = deletingId === cat._id;
                  return (
                    <div
                      key={cat._id}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-4 hover:border-slate-300 hover:bg-slate-50/80 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Tags className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                        <span className="text-xs font-semibold text-slate-700 truncate">{cat.name}</span>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteCategory(cat._id, cat.name)}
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
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
};

export default CategoryManager;
