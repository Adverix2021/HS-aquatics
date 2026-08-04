import React, { useState, useEffect, useRef } from 'react';
import { doc, setDoc, collection } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, UploadTask } from 'firebase/storage';
import { db, storage, auth } from '../lib/firebase';
import { createProduct, updateProduct, fetchCategories, sanitizeFirestorePayload } from '../services/api';
import { X, Loader2, Save, Sparkles, Image as ImageIcon, Upload, RotateCw, AlertTriangle, Search, Globe, ChevronDown, ChevronUp } from 'lucide-react';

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
  offerPrice?: number;
  category: string;
  categories?: string[];
  size?: string;
  scientificName?: string;
  stockQuantity: number;
  imageUrl: string;
  liveArrivalGuarantee: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seo?: {
    seoTitle?: string;
    seoDescription?: string;
    seoKeywords?: string;
  };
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
  const [offerPrice, setOfferPrice] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [size, setSize] = useState('');
  const [stockQuantity, setStockQuantity] = useState<number | ''>('');
  const [imageUrl, setImageUrl] = useState('');
  const [liveArrivalGuarantee, setLiveArrivalGuarantee] = useState(true);

  // SEO Fields
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [seoExpanded, setSeoExpanded] = useState(true);

  // Category Checkbox Selection Handler
  const handleCategoryChange = (categoryName: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedCategories((prev) => Array.from(new Set([...prev, categoryName])));
    } else {
      setSelectedCategories((prev) => prev.filter((c) => c !== categoryName));
    }
  };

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
      setOfferPrice(product.offerPrice !== undefined && product.offerPrice !== null ? product.offerPrice : '');
      setCategory(product.category || '');
      
      const initialCategories = Array.isArray(product.categories) && product.categories.length > 0
        ? product.categories
        : (product.category ? [product.category] : []);
      setSelectedCategories(initialCategories);

      setSize(product.size || product.scientificName || (product as any).metadata || '');
      setStockQuantity(product.stockQuantity !== undefined ? product.stockQuantity : '');
      setImageUrl(product.imageUrl || (product as any).image || '');
      setLiveArrivalGuarantee(product.liveArrivalGuarantee !== undefined ? Boolean(product.liveArrivalGuarantee) : false);

      // Populate SEO Metadata
      setSeoTitle(product.seoTitle || product.seo?.seoTitle || (product as any).metaTitle || '');
      setSeoDescription(product.seoDescription || product.seo?.seoDescription || (product as any).metaDescription || '');
      setSeoKeywords(product.seoKeywords || product.seo?.seoKeywords || (product as any).metaKeywords || '');
    } else {
      // Clear fields for add mode
      setTitle('');
      setDescription('');
      setCareGuide('');
      setShippingPolicy('');
      setPrice('');
      setOfferPrice('');
      setCategory('');
      setSelectedCategories([]);
      setSize('');
      setStockQuantity('');
      setImageUrl('');
      setLiveArrivalGuarantee(false);
      setSeoTitle('');
      setSeoDescription('');
      setSeoKeywords('');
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

      // 2. Refresh ID token if authenticated to ensure active claims
      if (auth.currentUser) {
        await auth.currentUser.getIdToken();
      }

      // 3. Resumable Storage Upload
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
    if (!title.trim() || !description.trim() || price === '' || selectedCategories.length === 0 || stockQuantity === '' || !imageUrl.trim()) {
      setError('Please fill in all required fields (Name, Description, Price, Categories, Stock, Image URL)');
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

    const primaryCategory = selectedCategories[0] || category || '';

    // Sanitized Firestore Payload (No undefined values)
    const rawPayload = {
      title: title.trim(),
      description: description.trim(),
      careGuide: careGuide.trim(),
      shippingPolicy: shippingPolicy.trim(),
      price: Number(price),
      offerPrice: offerPrice !== '' && !isNaN(Number(offerPrice)) ? Number(offerPrice) : null,
      category: primaryCategory,
      categories: selectedCategories,
      size: size.trim() || '',
      metadata: size.trim() || '',
      stockQuantity: Number(stockQuantity),
      imageUrl: imageUrl.trim(),
      image: imageUrl.trim(),
      liveArrivalGuarantee: Boolean(liveArrivalGuarantee),
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
      seoKeywords: seoKeywords.trim(),
      seo: {
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        seoKeywords: seoKeywords.trim(),
      },
      updatedAt: new Date().toISOString(),
    };

    const payload = sanitizeFirestorePayload(rawPayload);

    console.log("Submitting payload:", payload);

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

            {/* Fish Size */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Fish Size (e.g., 2-3 inches) <span className="text-slate-400 text-[9px]">(Optional)</span>
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="e.g. 2-3 inches"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
              />
            </div>

            {/* Categories selection (Checkboxes for Multiple Categories) */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Categories <span className="text-red-500">*</span> (Select one or more)
                </label>
                {selectedCategories.length > 0 && (
                  <span className="text-[10px] font-mono text-teal-700 bg-teal-50 border border-teal-200/60 px-2.5 py-0.5 rounded-full font-bold">
                    {selectedCategories.length} Selected
                  </span>
                )}
              </div>

              <div className="p-3 bg-slate-50/80 border border-slate-200 rounded-xl max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categories.length === 0 ? (
                  <p className="text-xs text-slate-400 col-span-2 py-2 text-center">Loading categories...</p>
                ) : (
                  categories.map((cat) => {
                    const catName = typeof cat === 'string' ? cat : cat.name;
                    const catId = typeof cat === 'object' ? (cat._id || cat.id || catName) : catName;
                    const isChecked = selectedCategories.includes(catName);

                    return (
                      <label
                        key={catId}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-teal-50 border-teal-300 text-teal-900 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          value={catName}
                          checked={isChecked}
                          onChange={(e) => handleCategoryChange(catName, e.target.checked)}
                          className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer accent-teal-600"
                        />
                        <span className="truncate">{catName}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            {/* Price INR */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Original Price (INR ₹) <span className="text-red-500">*</span>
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

            {/* Offer Price INR (Optional) */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-teal-700 mb-2">
                Offer Price (INR ₹) <span className="text-slate-400 font-normal lowercase">(optional)</span>
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value !== '' ? Number(e.target.value) : '')}
                placeholder="e.g. 249"
                className="w-full px-4 py-3 rounded-xl border border-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-mono transition-all text-slate-800 font-bold bg-teal-50/30"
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

            {/* Collapsible Search Engine Optimization (SEO) Section */}
            <div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">
              <button
                type="button"
                onClick={() => setSeoExpanded(!seoExpanded)}
                className="w-full flex items-center justify-between p-4 bg-white border-b border-slate-200 text-left cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 font-serif">Search Engine Optimization (SEO)</h3>
                    <p className="text-[10px] text-slate-500">Configure search result previews, meta titles, descriptions & keywords</p>
                  </div>
                </div>
                <div className="text-slate-400">
                  {seoExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {seoExpanded && (
                <div className="p-5 space-y-4 bg-white/60">
                  {/* Google Search Preview Card */}
                  <div className="p-3.5 bg-slate-900 text-white rounded-xl border border-slate-800 text-xs font-sans">
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono mb-1">
                      <Search className="w-3 h-3" />
                      <span>Google Search Preview</span>
                    </div>
                    <p className="text-blue-400 font-medium text-sm truncate hover:underline cursor-pointer">
                      {seoTitle.trim() || title.trim() || 'Product Name | HS Aquatics'}
                    </p>
                    <p className="text-emerald-500 text-[10px] truncate">
                      https://hsaquatics.com/product/{title ? title.toLowerCase().replace(/\s+/g, '-') : 'specimen'}
                    </p>
                    <p className="text-slate-300 text-[11px] line-clamp-2 mt-1 leading-relaxed">
                      {seoDescription.trim() || description.trim() || 'Premium live aquatic specimen available for safe nationwide transit with live arrival guarantee.'}
                    </p>
                  </div>

                  {/* Meta Title Field */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                        Meta Title
                      </label>
                      <span className={`text-[10px] font-mono ${seoTitle.length > 60 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                        {seoTitle.length}/60 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={100}
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder={title ? `${title} | HS Aquatics` : 'e.g. Red Discus Fish - Premium Aquatic Specimen'}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Recommended length: 50-60 characters for best search engine visibility.</p>
                  </div>

                  {/* Meta Description Field */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                        Meta Description
                      </label>
                      <span className={`text-[10px] font-mono ${seoDescription.length > 160 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                        {seoDescription.length}/160 chars
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={300}
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      placeholder="Enter a compelling summary for search results (recommended ~150-160 characters)..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Recommended length: 140-160 characters.</p>
                  </div>

                  {/* Meta Keywords Field */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Meta Keywords (Comma-Separated)
                    </label>
                    <input
                      type="text"
                      value={seoKeywords}
                      onChange={(e) => setSeoKeywords(e.target.value)}
                      placeholder="e.g. discus fish, freshwater fish, live aquarium, tropical fish, aquarium plants"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Separate keywords with commas for search crawlers.</p>
                  </div>
                </div>
              )}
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
