import React, { useState, useEffect, useRef } from 'react';
import { doc, setDoc, collection } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, UploadTask } from 'firebase/storage';
import { db, storage, auth } from '../lib/firebase';
import { createProduct, updateProduct, fetchCategories, sanitizeFirestorePayload } from '../services/api';
import { X, Loader2, Save, Sparkles, Image as ImageIcon, Upload, RotateCw, AlertTriangle } from 'lucide-react';

// Native HTML5 Canvas Image Pre-processing Helper (Max 1200px, WebP 0.8 quality)
const compressImageNative = (file: File, maxDimension = 1200, quality = 0.8): Promise<File> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return resolve(file);
    }
    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = (err) => reject(err);
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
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
              return reject(new Error('Canvas compression output null blob'));
            }
            const cleanName = file.name.replace(/\.[^/.]+$/, '') + '.webp';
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

  // UI & Upload State
  const [categories, setCategories] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeUploadTaskRef = useRef<UploadTask | null>(null);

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
    setSelectedFile(null);
    setUploadFailed(false);
    setError(null);
    setUploadProgress(null);
  }, [product, isOpen]);

  // Core Storage Upload Function (Resumable + Progress + 10s Timeout + No Base64 Fallback)
  const uploadFileToStorage = async (fileToUpload: File) => {
    setError(null);
    setUploadFailed(false);
    setUploadingImage(true);
    setUploadProgress(0);

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    try {
      // 1. Client-Side Canvas Pre-processing
      let processedFile: File = fileToUpload;
      try {
        processedFile = await compressImageNative(fileToUpload, 1200, 0.8);
      } catch (compressErr) {
        console.warn('Canvas compression notice: proceeding with raw file.', compressErr);
        processedFile = fileToUpload;
      }

      // Diagnostic user & claims logging
      console.log('UPLOAD DEBUG — current user:', auth.currentUser?.uid, auth.currentUser?.email);
      const freshToken = await auth.currentUser?.getIdTokenResult(true);
      console.log('UPLOAD DEBUG — live claims:', freshToken?.claims);

      // 2. Resumable Storage Upload
      const cleanFileName = processedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const storageRef = ref(storage, `products/${Date.now()}_${cleanFileName}`);
      const uploadTask = uploadBytesResumable(storageRef, processedFile);
      activeUploadTaskRef.current = uploadTask;

      const downloadURL = await new Promise<string>((resolve, reject) => {
        // Hard 10-second timeout kill-switch with REAL task cancellation
        timeoutId = setTimeout(() => {
          console.error('UPLOAD_TIMEOUT_EXCEEDED: Upload stalled for over 10 seconds. Canceling upload task.');
          try {
            uploadTask.cancel();
          } catch (cancelErr) {
            console.error('Error canceling upload task:', cancelErr);
          }
          reject(new Error('UPLOAD_TIMEOUT_EXCEEDED: Storage upload timed out after 10s. Transfer canceled.'));
        }, 10000);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            if (snapshot.totalBytes > 0) {
              const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
              setUploadProgress(progress);
            }
          },
          (err) => {
            if (timeoutId) clearTimeout(timeoutId);
            reject(err);
          },
          async () => {
            if (timeoutId) clearTimeout(timeoutId);
            try {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            } catch (urlErr) {
              reject(urlErr);
            }
          }
        );
      });

      // Successful upload: update image URL and clear error states
      setImageUrl(downloadURL);
      setUploadProgress(100);
      setUploadFailed(false);
      setError(null);
    } catch (err: any) {
      console.error('Firebase Upload Error:', err);
      const errCode = err?.code ? `[${err.code}] ` : '';
      const errMessage = err?.message || 'Storage upload failed.';

      // Strict failure state — no base64 fallback
      setUploadFailed(true);
      setError(`Image upload failed — please try again. ${errCode}${errMessage}`);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      activeUploadTaskRef.current = null;
      setUploadingImage(false);
      setUploadProgress(null);
    }
  };

  // Input change handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (e.target) {
      e.target.value = '';
    }

    setSelectedFile(file);

    // 1. Optimistic Local Preview
    const localPreviewUrl = URL.createObjectURL(file);
    setImageUrl(localPreviewUrl);

    // 2. Trigger Storage Upload
    await uploadFileToStorage(file);
  };

  // Retry upload button handler
  const handleRetryUpload = async () => {
    if (selectedFile) {
      await uploadFileToStorage(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (uploadFailed) {
      setError('Image upload failed — please retry upload before saving.');
      return;
    }

    if (uploadingImage) {
      setError('Please wait for the image upload to finish before submitting.');
      return;
    }

    // Basic Field Validation
    if (!title.trim() || !description.trim() || price === '' || !category || stockQuantity === '' || !imageUrl.trim()) {
      setError('Please fill in all required fields (Name, Description, Price, Category, Stock, Image URL)');
      return;
    }

    if (Number(price) < 0 || Number(stockQuantity) < 0) {
      setError('Price and Stock Quantity cannot be negative values.');
      return;
    }

    const specimenId = product?._id || (product as any)?.id;
    if (isEditMode && !specimenId) {
      setError('Document ID Verification Failed: Specimen ID is missing.');
      alert('Save failed: Unique specimen document ID is missing!');
      return;
    }

    setSubmitting(true);

    // Sanitized Firestore Payload (No undefined values)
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

        try {
          await updateProduct(specimenId, payload);
        } catch (apiErr) {
          console.warn('API route sync notice:', apiErr);
        }
      } else {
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

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Save failed:', error);
      const errorCode = error?.code ? `[${error.code}] ` : '';
      const errorMessage = error?.message || 'Failed to update specimen specs in database.';
      setError(`${errorCode}${errorMessage}`);
      alert(`Save failed: ${errorCode}${errorMessage}`);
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
            <div className={`p-4 border text-xs font-semibold rounded-xl leading-relaxed flex items-start gap-2.5 ${uploadFailed ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-red-50 border-red-200 text-red-700'}`}>
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p>{error}</p>
                {uploadFailed && selectedFile && (
                  <button
                    type="button"
                    onClick={handleRetryUpload}
                    className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] rounded-lg transition-all cursor-pointer shadow-sm"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Retry Image Upload</span>
                  </button>
                )}
              </div>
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
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setUploadFailed(false);
                    }}
                    placeholder="Paste image URL (https://...) or upload file below"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                  />
                </div>

                <label className={`inline-flex items-center justify-center gap-2 px-4 py-3 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 text-teal-800 font-bold text-xs rounded-xl cursor-pointer transition-all shrink-0 ${uploadingImage ? 'opacity-60 pointer-events-none' : ''}`}>
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                      <span>{uploadProgress !== null ? `Uploading ${uploadProgress}%...` : 'Processing...'}</span>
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

              {/* Progress Bar for Upload */}
              {uploadingImage && uploadProgress !== null && (
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="bg-teal-600 h-full transition-all duration-200 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              {/* Live Preview Thumbnail */}
              {imageUrl ? (
                <div className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                  <img
                    src={imageUrl}
                    alt="Specimen preview"
                    className="w-14 h-14 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="text-[11px] text-slate-600 truncate flex-1">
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
                placeholder="Enter custom care guide instructions..."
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
                placeholder="Enter custom shipping policy details..."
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
              disabled={submitting || uploadingImage}
              className="px-5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingImage || uploadFailed}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
