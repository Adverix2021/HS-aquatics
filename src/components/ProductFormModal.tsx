import React, { useState, useEffect } from 'react';
import { doc, setDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { createProduct, updateProduct, fetchCategories, sanitizeFirestorePayload } from '../services/api';
import { X, Loader2, Save, Sparkles, Image as ImageIcon, Upload } from 'lucide-react';

// Native HTML5 Canvas Image Compression helper
const compressImageNative = (file: File, maxWidth = 1200, quality = 0.8): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = (err) => reject(err);
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Canvas 2D context unavailable'));
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return reject(new Error('Canvas compression toBlob failed'));
            }
            const cleanName = file.name.replace(/\.[^/.]+$/, "") + '.webp';
            const compressedFile = new File([blob], cleanName, {
              type: 'image/webp',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          'image/webp',
          quality
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

interface Product {
  _id: string;
  id?: string;
  title: string;
  description: string;
  careGuide?: string;
  shippingPolicy?: string;
  price: number;
  category: string;
  scientificName?: string;
  stockQuantity: number;
  imageUrl: string;
  liveArrivalGuarantee: boolean;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: Product | null;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({ isOpen, onClose, onSuccess, product }) => {
  const isEditMode = !!product;

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [careGuide, setCareGuide] = useState('');
  const [shippingPolicy, setShippingPolicy] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [stockQuantity, setStockQuantity] = useState<number | ''>('');
  const [imageUrl, setImageUrl] = useState('');
  const [liveArrivalGuarantee, setLiveArrivalGuarantee] = useState(true);

  // UI State
  const [categories, setCategories] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategories(data.categories || []);
      } catch (err) {
        console.error('Error fetching categories in modal:', err);
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (product) {
      setTitle(product.title || '');
      setDescription(product.description || '');
      setCareGuide(product.careGuide || (product as any).care_guide || '');
      setShippingPolicy(product.shippingPolicy || (product as any).shipping_policy || '');
      setPrice(product.price !== undefined ? product.price : '');
      setCategory(product.category || '');
      setScientificName(product.scientificName || '');
      setStockQuantity(product.stockQuantity !== undefined ? product.stockQuantity : '');
      setImageUrl(product.imageUrl || (product as any).image || '');
      setLiveArrivalGuarantee(product.liveArrivalGuarantee !== undefined ? product.liveArrivalGuarantee : true);
    } else {
      // Clear fields for add mode
      setTitle('');
      setDescription('');
      setCareGuide('');
      setShippingPolicy('');
      setPrice('');
      setCategory('');
      setScientificName('');
      setStockQuantity('');
      setImageUrl('');
      setLiveArrivalGuarantee(true);
    }
    setError(null);
  }, [product, isOpen]);

  // Handle local file upload with Native HTML5 Canvas Compression & Firebase Storage
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (e.target) {
      e.target.value = '';
    }

    // 1. Instant Local Preview (Optimistic UI)
    const localPreviewUrl = URL.createObjectURL(file);
    setImageUrl(localPreviewUrl);

    setUploadingImage(true);

    let fileToUpload: File = file;

    try {
      // Step 1: Native Canvas Compression with Profiling & Fallback
      console.time('1. Canvas Compression');
      try {
        fileToUpload = await compressImageNative(file, 1200, 0.8);
      } catch (compressErr: any) {
        console.error("Native Canvas Compression Error:", compressErr);
        alert(`Compression error: ${compressErr?.message || 'Compression failed'}. Uploading raw original file...`);
        fileToUpload = file; // Fallback to raw original file
      } finally {
        console.timeEnd('1. Canvas Compression');
      }

      // Step 2: Firebase Storage Upload with Profiling
      console.time('2. Firebase Upload');
      try {
        const cleanFileName = fileToUpload.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const storageRef = ref(storage, `products/${Date.now()}_${cleanFileName}`);
        const snapshot = await uploadBytes(storageRef, fileToUpload);
        const downloadURL = await getDownloadURL(snapshot.ref);
        setImageUrl(downloadURL);
      } catch (firebaseErr: any) {
        console.error("Firebase Upload Error:", firebaseErr);
        alert(`Firebase Upload Error: ${firebaseErr?.message || 'Unknown error'}`);

        // Data URL fallback if storage upload fails
        try {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
              if (event.target?.result) resolve(event.target.result as string);
              else reject(new Error('Failed to convert image to Data URL'));
            };
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(fileToUpload);
          });
          setImageUrl(dataUrl);
        } catch (fallbackErr: any) {
          console.error("Data URL Fallback Error:", fallbackErr);
          setError(`Upload failed: ${firebaseErr?.message || fallbackErr?.message || 'Unknown error'}`);
        }
      } finally {
        console.timeEnd('2. Firebase Upload');
      }
    } catch (globalErr: any) {
      console.error("Image Upload Processing Error:", globalErr);
      alert(`Image processing error: ${globalErr?.message || 'Unknown error'}`);
    } finally {
      // Guaranteed reset of uploading indicator state
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic Validation
    if (!title.trim() || !description.trim() || price === '' || !category || stockQuantity === '' || !imageUrl.trim()) {
      const valError = 'Please fill in all required fields (Name, Description, Price, Category, Stock, Image URL)';
      setError(valError);
      return;
    }

    if (Number(price) < 0 || Number(stockQuantity) < 0) {
      const valError = 'Price and Stock Quantity cannot be negative values.';
      setError(valError);
      return;
    }

    // Document ID Verification
    const specimenId = product?._id || (product as any)?.id;
    if (isEditMode && !specimenId) {
      const missingIdError = new Error('Document ID Verification Failed: Unique specimen ID is missing for editing.');
      console.error('Save failed:', missingIdError);
      setError('Document ID Verification Failed: Specimen ID is missing.');
      alert('Save failed: Unique specimen document ID is missing!');
      return;
    }

    setSubmitting(true);

    const rawPayload = {
      title: title.trim(),
      description: description.trim(),
      careGuide: careGuide.trim() || null,
      shippingPolicy: shippingPolicy.trim() || null,
      price: Number(price),
      category,
      scientificName: scientificName.trim() || null,
      stockQuantity: Number(stockQuantity),
      imageUrl: imageUrl.trim(),
      image: imageUrl.trim(),
      liveArrivalGuarantee,
      updatedAt: new Date().toISOString(),
    };

    const payload = sanitizeFirestorePayload(rawPayload);

    try {
      if (isEditMode) {
        if (!specimenId) {
          throw new Error('Document ID Verification Failed: Specimen ID is missing.');
        }

        // Firestore Update Logic - Write updateDoc/setDoc to permanently save state to database
        const docRef = doc(db, 'products', specimenId);
        await setDoc(
          docRef,
          {
            ...payload,
            _id: specimenId,
            id: specimenId,
          },
          { merge: true }
        );

        // Notify API service if present
        try {
          await updateProduct(specimenId, payload);
        } catch (apiErr) {
          console.warn('API route sync notice:', apiErr);
        }
      } else {
        // Create new specimen document in Firestore database
        const newDocRef = doc(collection(db, 'products'));
        const newId = newDocRef.id;
        await setDoc(newDocRef, {
          ...payload,
          _id: newId,
          id: newId,
          createdAt: new Date().toISOString(),
        });

        try {
          await createProduct({ ...payload, _id: newId });
        } catch (apiErr) {
          console.warn('API route sync notice:', apiErr);
        }
      }

      // Success Callback: Modal closes ONLY if database update is 100% successful
      onSuccess();
      onClose();
    } catch (error: any) {
      // Strict Error Logging
      console.error('Save failed:', error);
      const errorCode = error?.code ? `[${error.code}] ` : '';
      const errorMessage = error?.message || 'Failed to update specimen specs in database. Please check permissions or connection.';
      const fullDetail = `${errorCode}${errorMessage}`;
      setError(fullDetail);
      alert(`Save failed: ${fullDetail}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <h3 className="font-serif text-lg font-bold text-slate-800">
              {isEditMode ? 'Modify Specimen Specs' : 'Introduce New Aquatic Specimen'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-100 hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl leading-relaxed">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Title / Name */}
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Product Title / Common Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Blue Diamond Guppy"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
              />
            </div>

            {/* Scientific Name */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Scientific Name <span className="text-slate-400 text-[9px]">(Optional)</span>
              </label>
              <input
                type="text"
                value={scientificName}
                onChange={(e) => setScientificName(e.target.value)}
                placeholder="e.g. Poecilia reticulata"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
              />
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-700 font-semibold cursor-pointer"
              >
                <option value="">Choose category...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price INR */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Price (INR ₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value !== '' ? Number(e.target.value) : '')}
                placeholder="e.g. 299"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-mono transition-all text-slate-800 font-bold"
              />
            </div>

            {/* Stock quantity */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Stock Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value !== '' ? Number(e.target.value) : '')}
                placeholder="e.g. 50"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-mono transition-all text-slate-800 font-bold"
              />
            </div>

            {/* Image URL Input & File Upload */}
            <div className="sm:col-span-2 space-y-3">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Specimen Image <span className="text-red-500">*</span>
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <ImageIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Paste image URL (https://...) or upload file below"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                  />
                </div>

                <label className={`inline-flex items-center justify-center gap-2 px-4 py-3 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 text-teal-800 font-bold text-xs rounded-xl cursor-pointer transition-all shrink-0 ${uploadingImage ? 'opacity-60 pointer-events-none' : ''}`}>
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                      <span>Compressing & Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-teal-600" />
                      <span>Upload File from PC</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage || submitting}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Live Preview Thumbnail if imageUrl is present */}
              {imageUrl ? (
                <div className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                  <img
                    src={imageUrl}
                    alt="Specimen preview"
                    className="w-14 h-14 rounded-lg object-cover border border-slate-200 bg-white"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="text-[11px] text-slate-600 truncate">
                    <p className="font-semibold text-slate-800">Selected Image Preview</p>
                    <p className="text-[10px] text-slate-400 truncate max-w-xs">{imageUrl}</p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Description Textarea */}
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Specimen Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write detailed acclimatization notes, feeding specifications, care difficulty, water parameters..."
                required
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
              />
            </div>

            {/* Care Guide Textarea */}
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Care Guide (Water Parameters, Tank Setup, Diet)
              </label>
              <textarea
                value={careGuide}
                onChange={(e) => setCareGuide(e.target.value)}
                placeholder="Enter custom care guide instructions (e.g. Recommended pH 6.5-7.5, Temp 24-28°C, omnivore diet...)"
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
              />
            </div>

            {/* Shipping Policy Textarea */}
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Shipping Policy (Packing, Dispatch, Live Arrival)
              </label>
              <textarea
                value={shippingPolicy}
                onChange={(e) => setShippingPolicy(e.target.value)}
                placeholder="Enter custom shipping policy details (e.g. Double-bagged with oxygen, styrofoam insulation, 100% DOA refund policy...)"
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
              />
            </div>

            {/* Live Arrival Guarantee checkbox */}
            <div className="sm:col-span-2 flex items-center gap-3 bg-slate-50 p-4 border border-slate-100 rounded-xl">
              <input
                type="checkbox"
                id="liveArrivalGuarantee"
                checked={liveArrivalGuarantee}
                onChange={(e) => setLiveArrivalGuarantee(e.target.checked)}
                className="w-4 h-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded cursor-pointer"
              />
              <label htmlFor="liveArrivalGuarantee" className="text-xs font-medium text-slate-700 select-none cursor-pointer">
                Include <strong className="text-teal-700">Live Arrival Guarantee</strong> (Recommended for live specimens)
              </label>
            </div>

          </div>

          {/* Form Actions footer */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Submitting specs...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{isEditMode ? 'Apply Spec Edits' : 'Deploy Specimen'}</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default ProductFormModal;
