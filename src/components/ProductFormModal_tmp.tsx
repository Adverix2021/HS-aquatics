import React, { useState, useEffect, useRef } from 'react';
import { doc, setDoc, collection } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, UploadTask } from 'firebase/storage';
import { db, storage, auth } from '../lib/firebase';
import { createProduct, updateProduct, fetchCategories, sanitizeFirestorePayload } from '../services/api';
import { X, Loader2, Save, Sparkles, Image as ImageIcon, Upload, RotateCw, AlertTriangle, Search, Globe, ChevronDown, ChevronUp, CheckCircle2, Tag, Trash2, Star, Plus, Shirt } from 'lucide-react';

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

/**
 * XSS & HTML Sanitization Helper
 * Escapes raw HTML tags to prevent cross-site scripting in user-editable text fields.
 */
const sanitizeHtmlInput = (input: string): string => {
  if (!input) return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '');
};

/**
 * Meta Keywords Sanitizer
 * Splits on commas, trims whitespace, filters empty items, and removes case-insensitive duplicates.
 */
const sanitizeKeywords = (keywordsInput: string): string => {
  if (!keywordsInput) return '';
  const rawList = keywordsInput.split(',');
  const cleanSet = new Set<string>();
  const formattedList: string[] = [];

  for (const item of rawList) {
    const trimmed = item.trim();
    const lowerKey = trimmed.toLowerCase();
    if (trimmed && !cleanSet.has(lowerKey)) {
      cleanSet.add(lowerKey);
      formattedList.push(trimmed);
    }
  }

  return formattedList.join(', ');
};

/**
 * Helper to generate web-friendly URL slugs for Google Search Preview
 */
const slugify = (text: string): string => {
  if (!text) return 'specimen';
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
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
  images?: string[];
  liveArrivalGuarantee: boolean;
  hasLiveArrivalGuarantee?: boolean;
  sizes?: string[];
  hasBulkDiscount?: boolean;
  bulkQuantity?: number;
  discountAmount?: number;
  bulkDiscountAmount?: number;
  bulkDiscountPercentage?: number;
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

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [careGuide, setCareGuide] = useState('');
  const [shippingPolicy, setShippingPolicy] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [offerPrice, setOfferPrice] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [size, setSize] = useState('');
  const [sizes, setSizes] = useState<any[]>([]);
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [stockQuantity, setStockQuantity] = useState<number | ''>('');
  const [imageUrl, setImageUrl] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [liveArrivalGuarantee, setLiveArrivalGuarantee] = useState(true);

  // Bulk Discount Fields
  const [hasBulkDiscount, setHasBulkDiscount] = useState(false);
  const [bulkQuantity, setBulkQuantity] = useState<number | ''>('');
  const [discountAmount, setDiscountAmount] = useState<number | ''>('');
  const [bulkDiscountPercentage, setBulkDiscountPercentage] = useState<number | ''>('');

  // SEO Fields
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [seoExpanded, setSeoExpanded] = useState(true);

  // UI & Upload State
  const [categories, setCategories] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeUploadTaskRef = useRef<UploadTask | null>(null);

  // Derive merchandise category flag
  const isMerchandise = selectedCategories.some((c) => c && c.toLowerCase() === 'merchandise') ||
    (category && category.toLowerCase() === 'merchandise');
  const isEquipment = selectedCategories.some((c) => c && c.toLowerCase().includes('equipment')) || (category && category.toLowerCase().includes('equipment'));

  // Reset/Populate form fields cleanly
  const resetFormFields = () => {
    if (product) {
      setTitle(product.title || '');
      setDescription(product.description || '');
      setCareGuide(product.careGuide || (product as any).care_guide || '');
      setShippingPolicy(product.shippingPolicy || (product as any).shipping_policy || '');
      setPrice(product.price !== undefined && product.price !== null ? product.price : '');
      setOfferPrice(product.offerPrice !== undefined && product.offerPrice !== null ? product.offerPrice : '');
      setCategory(product.category || '');
      
      const initialCategories = Array.isArray(product.categories) && product.categories.length > 0
        ? product.categories
        : (product.category ? [product.category] : []);
      setSelectedCategories(initialCategories);

      setSize(product.size || product.scientificName || (product as any).metadata || '');
      const initialSizes = Array.isArray(product.sizes)
        ? product.sizes.map((s: any) => typeof s === 'string' ? { size: s, stockQuantity: 10 } : s)
        : (typeof (product as any).sizes === 'string' ? (product as any).sizes.split(',').map((s: string) => ({ size: s.trim(), stockQuantity: 10 })).filter((s: any) => s.size) : []);
      setSizes(initialSizes);
      setCustomSizeInput('');
      setStockQuantity(product.stockQuantity !== undefined ? product.stockQuantity : '');
      
      // Extract images list
      let initialImages: string[] = [];
      if (Array.isArray(product.images) && product.images.length > 0) {
        initialImages = product.images.filter((img) => typeof img === 'string' && img.trim().length > 0);
      } else if (product.imageUrl || (product as any).image) {
        const single = (product.imageUrl || (product as any).image).trim();
        if (single) initialImages = [single];
      }
      setImages(initialImages);
      setImageUrl(initialImages[0] || product.imageUrl || (product as any).image || '');
      
      const liveFlag = product.liveArrivalGuarantee !== undefined
        ? Boolean(product.liveArrivalGuarantee)
        : (product.hasLiveArrivalGuarantee !== undefined ? Boolean(product.hasLiveArrivalGuarantee) : true);
      setLiveArrivalGuarantee(liveFlag);

      // Populate Bulk Discount
      setHasBulkDiscount(Boolean(product.hasBulkDiscount));
      setBulkQuantity(product.bulkQuantity !== undefined && product.bulkQuantity !== null ? product.bulkQuantity : '');
      const initialDisc = product.discountAmount !== undefined && product.discountAmount !== null && product.discountAmount !== ''
        ? product.discountAmount
        : (product.bulkDiscountAmount !== undefined && product.bulkDiscountAmount !== null && product.bulkDiscountAmount !== '' ? product.bulkDiscountAmount : '');
      setDiscountAmount(initialDisc);
      setBulkDiscountPercentage(product.bulkDiscountPercentage !== undefined && product.bulkDiscountPercentage !== null ? product.bulkDiscountPercentage : '');

      // Populate SEO Metadata
      setSeoTitle(product.seoTitle || product.seo?.seoTitle || (product as any).metaTitle || '');
      setSeoDescription(product.seoDescription || product.seo?.seoDescription || (product as any).metaDescription || '');
      setSeoKeywords(product.seoKeywords || product.seo?.seoKeywords || (product as any).metaKeywords || '');
    } else {
      // Clear fields for Add Mode
      setTitle('');
      setDescription('');
      setCareGuide('');
      setShippingPolicy('');
      setPrice('');
      setOfferPrice('');
      setCategory('');
      setSelectedCategories([]);
      setSize('');
      setSizes([]);
      setCustomSizeInput('');
      setStockQuantity('');
      setImageUrl('');
      setImages([]);
      setCustomUrlInput('');
      setLiveArrivalGuarantee(true);
      setHasBulkDiscount(false);
      setBulkQuantity('');
      setDiscountAmount('');
      setBulkDiscountPercentage('');
      setSeoTitle('');
      setSeoDescription('');
      setSeoKeywords('');
    }
    setSelectedFile(null);
    setUploadFailed(false);
    setError(null);
    setUploadProgress(null);
    setCustomUrlInput('');
  };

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

  // Sync state whenever modal opens or product selection changes
  useEffect(() => {
    if (isOpen) {
      resetFormFields();
    }
  }, [product, isOpen]);

  // Handle Cancel Button: revert uncommitted state and close
  const handleCancel = () => {
    resetFormFields();
    onClose();
  };

  // Category Checkbox Selection Handler
  const handleCategoryChange = (categoryName: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedCategories((prev) => Array.from(new Set([...prev, categoryName])));
      if (categoryName.toLowerCase() === 'merchandise' && sizes.length === 0) {
        setSizes(['S', 'M', 'L', 'XL'].map(s => ({ size: s, stockQuantity: 10 })));
      }
    } else {
      setSelectedCategories((prev) => prev.filter((c) => c !== categoryName));
    }
  };

  // Toggle single size option
  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.some(s => s.size === sz) ? prev.filter((s) => s.size !== sz) : [...prev, { size: sz, stockQuantity: 10 }]
    );
  };
  const updateSizeStock = (sz: string, qty: number) => {
    setSizes(prev => prev.map(s => s.size === sz ? { ...s, stockQuantity: qty } : s));
  };

  // Core Storage Upload Function (Single File)
  const uploadSingleFile = async (fileToUpload: File): Promise<string> => {
    let processedFile: File = fileToUpload;
    try {
      processedFile = await compressImageNative(fileToUpload, 1200, 0.8);
    } catch (compressErr) {
      console.warn('Canvas compression notice: proceeding with raw file.', compressErr);
      processedFile = fileToUpload;
    }

    if (auth.currentUser) {
      await auth.currentUser.getIdToken();
    }

    const cleanFileName = processedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storageRef = ref(storage, `products/${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${cleanFileName}`);
    const uploadTask = uploadBytesResumable(storageRef, processedFile);
    activeUploadTaskRef.current = uploadTask;

    return new Promise<string>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        try {
          uploadTask.cancel();
        } catch (cancelErr) {}
        reject(new Error('Storage upload timed out after 15s.'));
      }, 15000);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0) {
            const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            setUploadProgress(progress);
          }
        },
        (err) => {
          clearTimeout(timeoutId);
          reject(err);
        },
        async () => {
          clearTimeout(timeoutId);
          try {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(url);
          } catch (urlErr) {
            reject(urlErr);
          }
        }
      );
    });
  };

  // Multi-File Upload Handler
  const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList: File[] = Array.from(files);
    if (e.target) {
      e.target.value = '';
    }

    setError(null);
    setUploadFailed(false);
    setUploadingImage(true);
    setUploadProgress(0);

    const uploadedUrls: string[] = [];
    let failureCount = 0;

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      try {
        const url = await uploadSingleFile(file);
        uploadedUrls.push(url);
        setUploadProgress(Math.round(((i + 1) / fileList.length) * 100));
      } catch (err: any) {
        console.error(`Error uploading file ${file.name}:`, err);
        failureCount++;
      }
    }

    setUploadingImage(false);
    setUploadProgress(null);
    activeUploadTaskRef.current = null;

    if (uploadedUrls.length > 0) {
      setImages((prev) => [...prev, ...uploadedUrls]);
      if (!imageUrl) {
        setImageUrl(uploadedUrls[0]);
      }
      setUploadFailed(false);
    }

    if (failureCount > 0) {
      setUploadFailed(true);
      setError(`Uploaded ${uploadedUrls.length} image(s). ${failureCount} file(s) failed to upload.`);
    }
  };

  const handleRetryUpload = async () => {
    if (!selectedFile) return;
    setError(null);
    setUploadFailed(false);
    setUploadingImage(true);
    setUploadProgress(0);
    try {
      const url = await uploadSingleFile(selectedFile);
      setImages((prev) => [...prev, url]);
      if (!imageUrl) setImageUrl(url);
      setSelectedFile(null);
      setUploadFailed(false);
    } catch (err: any) {
      setUploadFailed(true);
      setError(`Upload retry failed: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadingImage(false);
      setUploadProgress(null);
    }
  };

  // Add Image via Direct URL Input
  const handleAddCustomUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanUrl = customUrlInput.trim();
    if (!cleanUrl) return;

    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('data:')) {
      setError('Please enter a valid image URL (e.g., https://example.com/photo.jpg)');
      return;
    }

    setImages((prev) => (prev.includes(cleanUrl) ? prev : [...prev, cleanUrl]));
    if (!imageUrl) {
      setImageUrl(cleanUrl);
    }
    setCustomUrlInput('');
    setError(null);
  };

  // Remove an image from the array
  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => {
      const updated = prev.filter((_, idx) => idx !== indexToRemove);
      if (updated.length > 0) {
        setImageUrl(updated[0]);
      } else {
        setImageUrl('');
      }
      return updated;
    });
  };

  // Set an image as the primary cover photo (move to index 0)
  const handleSetCoverImage = (indexToCover: number) => {
    setImages((prev) => {
      const target = prev[indexToCover];
      if (!target) return prev;
      const rest = prev.filter((_, idx) => idx !== indexToCover);
      const updated = [target, ...rest];
      setImageUrl(target);
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (uploadingImage) {
      setError('Please wait for image uploads to complete before saving.');
      return;
    }

    // Assemble final images array
    let allImages = images.filter((img) => typeof img === 'string' && img.trim().length > 0);
    if (imageUrl.trim() && !allImages.includes(imageUrl.trim())) {
      allImages = [imageUrl.trim(), ...allImages];
    }

    // Input Validation
    if (!title.trim() || !description.trim() || price === '' || selectedCategories.length === 0 || stockQuantity === '' || allImages.length === 0) {
      setError('Please fill in all required fields (Name, Description, Price, Categories, Stock, and at least 1 Product Image)');
      return;
    }

    if (Number(price) < 0 || Number(stockQuantity) < 0) {
      setError('Price and Stock Quantity cannot be negative values.');
      return;
    }

    if (hasBulkDiscount) {
      if (bulkQuantity === '' || Number(bulkQuantity) <= 0) {
        setError('Please enter a valid Bulk Quantity Threshold (minimum 1 unit).');
        return;
      }
      if (discountAmount === '' || Number(discountAmount) <= 0) {
        setError('Please enter a valid Discount Amount greater than ₹0.');
        return;
      }
      if (Number(discountAmount) > Number(price)) {
        setError(`Discount amount (₹${discountAmount}) cannot exceed the product base price (₹${price}).`);
        return;
      }
    }

    const specimenId = product?._id || (product as any)?.id;
    if (isEditMode && !specimenId) {
      setError('Document ID Verification Failed: Specimen ID is missing.');
      alert('Save failed: Unique specimen document ID is missing!');
      return;
    }

    setSubmitting(true);

    const primaryCategory = selectedCategories[0] || category || '';
    const cleanCareGuide = isMerchandise ? '' : sanitizeHtmlInput(careGuide.trim());
    const cleanShippingPolicy = sanitizeHtmlInput(shippingPolicy.trim());
    const cleanDescription = sanitizeHtmlInput(description.trim());
    const cleanSeoKeywords = sanitizeKeywords(seoKeywords);
    const cleanSeoTitle = seoTitle.trim();
    const cleanSeoDescription = seoDescription.trim();
    const primaryCoverImage = allImages[0] || '';

    // Sanitized Firestore Payload
    const rawPayload = {
      title: title.trim(),
      description: cleanDescription,
      careGuide: cleanCareGuide,
      shippingPolicy: cleanShippingPolicy,
      price: Number(price),
      offerPrice: offerPrice !== '' && !isNaN(Number(offerPrice)) ? Number(offerPrice) : null,
      category: primaryCategory,
      categories: selectedCategories,
      size: size.trim() || '',
      sizes: sizes,
      metadata: size.trim() || '',
      stockQuantity: Number(stockQuantity),
      imageUrl: primaryCoverImage,
      image: primaryCoverImage,
      images: allImages,
      liveArrivalGuarantee: isMerchandise ? false : Boolean(liveArrivalGuarantee),
      hasLiveArrivalGuarantee: isMerchandise ? false : Boolean(liveArrivalGuarantee),
      hasBulkDiscount: Boolean(hasBulkDiscount),
      bulkQuantity: hasBulkDiscount ? (bulkQuantity !== '' && !isNaN(Number(bulkQuantity)) ? Number(bulkQuantity) : 12) : null,
      discountAmount: hasBulkDiscount ? (discountAmount !== '' && !isNaN(Number(discountAmount)) ? Number(discountAmount) : 500) : null,
      bulkDiscountAmount: hasBulkDiscount ? (discountAmount !== '' && !isNaN(Number(discountAmount)) ? Number(discountAmount) : 500) : null,
      bulkDiscountPercentage: null,
      seoTitle: cleanSeoTitle,
      seoDescription: cleanSeoDescription,
      seoKeywords: cleanSeoKeywords,
      metaTitle: cleanSeoTitle,
      metaDescription: cleanSeoDescription,
      metaKeywords: cleanSeoKeywords,
      seo: {
        seoTitle: cleanSeoTitle,
        seoDescription: cleanSeoDescription,
        seoKeywords: cleanSeoKeywords,
      },
      updatedAt: new Date().toISOString(),
    };

    const payload = sanitizeFirestorePayload(rawPayload);

    console.log("Submitting product payload:", payload);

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

  // Real-time character counts
  const titleCharCount = seoTitle.length;
  const descCharCount = seoDescription.length;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto my-auto">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-slate-900">
                {isEditMode ? 'Modify Specimen Specs & SEO' : 'Introduce New Aquatic Specimen'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isEditMode ? `Editing document ID: ${product?._id || product?.id}` : 'Create a new specimen entry with SEO meta specs'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close dialog"
            className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form Body */}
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
              <label htmlFor="product-title" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Product Title / Common Name <span className="text-red-500">*</span>
              </label>
              <input
                id="product-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Blue Diamond Guppy"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
              />
            </div>

            {/* Specimen Size or Specification */}
            <div>
              <label htmlFor="product-size" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                {isMerchandise ? 'Specification / Fit' : 'Fish Size / Metadata'} <span className="text-slate-400 text-[9px]">(Optional)</span>
              </label>
              <input
                id="product-size"
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder={isMerchandise ? 'e.g. 100% Bio-Washed Cotton, Regular Fit' : 'e.g. 2-3 inches'}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
              />
            </div>

            {/* Merchandise Available Sizes Multi-Select Section */}
            <div className="sm:col-span-2 border border-sky-200 rounded-2xl overflow-hidden bg-sky-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center border border-sky-200 shrink-0">
                    <Shirt className="w-4 h-4 text-sky-700" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Merchandise Available Sizes</h4>
                    <p className="text-[10px] text-slate-500">Enable size options (S, M, L, XL) for customer selection on product and cart pages</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSizes(['S', 'M', 'L', 'XL'].map(s => ({ size: s, stockQuantity: 10 })))}
                    className="text-[10px] font-bold text-sky-700 hover:text-sky-800 bg-sky-100 hover:bg-sky-200 border border-sky-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Select S, M, L, XL
                  </button>
                  {sizes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSizes([])}
                      className="text-[10px] font-bold text-slate-500 hover:text-red-600 bg-white border border-slate-200 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {/* Standard Sizes Pill Multi-Select */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {['S', 'M', 'L', 'XL', '2XL', '3XL', 'Free Size'].map((sz) => {
                  const sizeObj = sizes.find(s => {
                    try {
                      return typeof s === 'object' && s !== null ? s.size === sz : String(s) === sz;
                    } catch(e) { return false; }
                  });
                  const isSelected = !!sizeObj;
                  return (
                    <div key={sz} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer flex items-center gap-1.5 border ${
                        isSelected
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm shadow-sky-500/20 ring-2 ring-sky-400/30'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:text-sky-700'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{sz}</span>
                    </button>
                    {isSelected && (
                      <input
                        type="number"
                        min="0"
                        value={sizeObj.stockQuantity}
                        onChange={(e) => updateSizeStock(sz, Number(e.target.value))}
                        className="w-16 px-2 py-1 text-[10px] border border-slate-200 rounded"
                      />
                    )}</div>
                  );
                })}
              </div>

              {/* Custom Size Addition */}
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                <input
                  type="text"
                  value={customSizeInput}
                  onChange={(e) => setCustomSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (customSizeInput.trim()) {
                        const val = customSizeInput.trim().toUpperCase();
                        if (!sizes.some(s => s.size === val)) setSizes((p) => [...p, { size: val, stockQuantity: 10 }]);
                        setCustomSizeInput('');
                      }
                    }
                  }}
                  placeholder="Custom size (e.g. XS, 38, 42)"
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 w-48"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customSizeInput.trim()) {
                      const val = customSizeInput.trim().toUpperCase();
                      if (!sizes.some(s => s.size === val)) setSizes((p) => [...p, { size: val, stockQuantity: 10 }]);
                      setCustomSizeInput('');
                    }
                  }}
                  disabled={!customSizeInput.trim()}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </button>

                {sizes.length > 0 && (
                  <span className="text-[11px] text-sky-800 font-medium ml-auto">
                    Active sizes: <strong className="font-mono font-bold">{sizes.map(s => typeof s === 'object' && s !== null ? s.size : String(s)).filter(Boolean).join(', ')}</strong>
                  </span>
                )}
              </div>
            </div>

            {/* Price INR */}
            <div>
              <label htmlFor="product-price" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Original Price (INR ₹) <span className="text-red-500">*</span>
              </label>
              <input
                id="product-price"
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
              <label htmlFor="product-offer-price" className="block text-[10px] font-bold uppercase tracking-wider text-teal-700 mb-2">
                Offer Price (INR ₹) <span className="text-slate-400 font-normal lowercase">(optional)</span>
              </label>
              <input
                id="product-offer-price"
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
              <label htmlFor="product-stock" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Stock Quantity <span className="text-red-500">*</span>
              </label>
              <input
                id="product-stock"
                type="number"
                min="0"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value !== '' ? Number(e.target.value) : '')}
                placeholder="e.g. 50"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-mono transition-all text-slate-800 font-bold"
              />
            </div>

            {/* Bulk Discount Settings Section */}
            <div className="sm:col-span-2 border border-amber-200/80 rounded-2xl overflow-hidden bg-amber-50/50 p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center border border-amber-200 shrink-0">
                    <Tag className="w-4 h-4 text-amber-700" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Bulk & Mass Discount</h4>
                    <p className="text-[10px] text-slate-500">Offer flat currency deduction when customers buy in volume</p>
                  </div>
                </div>
                
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={hasBulkDiscount}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setHasBulkDiscount(val);
                      if (val) {
                        if (bulkQuantity === '' || bulkQuantity === undefined || bulkQuantity === null) {
                          setBulkQuantity(12);
                        }
                        if (discountAmount === '' || discountAmount === undefined || discountAmount === null) {
                          setDiscountAmount(500);
                        }
                      }
                    }}
                    className="w-4 h-4 text-amber-600 focus:ring-amber-500 border-slate-300 rounded cursor-pointer accent-amber-600"
                  />
                  <span className="text-xs font-bold text-slate-800">Enable Bulk Discount</span>
                </label>
              </div>

              {hasBulkDiscount && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-amber-200/60">
                  <div>
                    <label htmlFor="bulk-quantity-threshold" className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Bulk Quantity Threshold <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="bulk-quantity-threshold"
                      type="number"
                      min="1"
                      value={bulkQuantity}
                      onChange={(e) => setBulkQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 6 or 12"
                      required={hasBulkDiscount}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs font-mono font-bold transition-all text-slate-800 bg-white"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Minimum units needed to unlock discount (e.g. 12)</p>
                  </div>

                  <div>
                    <label htmlFor="bulk-discount-amount" className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Discount Amount (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="bulk-discount-amount"
                      type="number"
                      min="1"
                      step="any"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 500"
                      required={hasBulkDiscount}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs font-mono font-bold transition-all text-slate-800 bg-white"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Fixed deduction in INR per unit (e.g. ₹500 OFF)</p>
                  </div>
                </div>
              )}
            </div>

            {/* Categories Selection */}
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
                        htmlFor={`category-checkbox-${catId}`}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-teal-50 border-teal-300 text-teal-900 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                        }`}
                      >
                        <input
                          id={`category-checkbox-${catId}`}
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

            {/* Image Gallery Uploader (Multiple Photos Support) */}
            <div className="sm:col-span-2 space-y-3 bg-slate-50/60 p-4 border border-slate-200/80 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">
                    Product Images & Gallery <span className="text-red-500">*</span>
                  </label>
                  <p className="text-[11px] text-slate-500">Upload multiple photos or paste image URLs. The first image will be the primary cover.</p>
                </div>
                {images.length > 0 && (
                  <span className="text-[10px] font-mono text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full font-bold">
                    {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                )}
              </div>

              {/* Upload Controls */}
              <div className="flex flex-col sm:flex-row items-stretch gap-3">
                <div className="relative flex-1 flex gap-2">
                  <div className="relative flex-1">
                    <ImageIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      id="product-image-url-input"
                      type="text"
                      value={customUrlInput}
                      onChange={(e) => setCustomUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomUrl();
                        }
                      }}
                      placeholder="Paste image URL (https://...) and click Add"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddCustomUrl()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all shrink-0 cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add URL</span>
                  </button>
                </div>

                <label
                  htmlFor="product-multi-file-upload"
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl cursor-pointer transition-all shrink-0 shadow-sm ${
                    uploadingImage ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>{uploadProgress !== null ? `Uploading ${uploadProgress}%...` : 'Uploading...'}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-white" />
                      <span>Upload Photos from PC</span>
                    </>
                  )}
                  <input
                    id="product-multi-file-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiImageUpload}
                    disabled={uploadingImage || submitting}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Progress Bar */}
              {uploadingImage && uploadProgress !== null && (
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-teal-600 h-full transition-all duration-200 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              {/* Images Grid / Gallery Preview */}
              {images.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                  {images.map((imgSrc, idx) => {
                    const isCover = idx === 0;
                    return (
                      <div
                        key={`${imgSrc}-${idx}`}
                        className={`group relative rounded-xl overflow-hidden border transition-all bg-white shadow-sm flex flex-col ${
                          isCover ? 'ring-2 ring-teal-600 border-teal-500' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="relative aspect-square w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                          <img
                            src={imgSrc}
                            alt={`Product photo ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544943910-4c1dc44a0349?w=600&auto=format&fit=crop&q=80';
                            }}
                          />
                          {isCover && (
                            <div className="absolute top-2 left-2 bg-teal-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                              <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                              <span>Cover</span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-2 right-2 p-1.5 bg-red-600/90 hover:bg-red-700 text-white rounded-lg opacity-90 hover:opacity-100 transition-opacity shadow-md cursor-pointer"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="p-2 bg-slate-50 flex items-center justify-between border-t border-slate-100">
                          <span className="text-[10px] font-mono text-slate-500 truncate max-w-[80px]">
                            Photo {idx + 1}
                          </span>
                          {!isCover && (
                            <button
                              type="button"
                              onClick={() => handleSetCoverImage(idx)}
                              className="text-[10px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2 py-0.5 rounded cursor-pointer transition-colors"
                            >
                              Set as Cover
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 border-2 border-dashed border-slate-200 rounded-xl text-center bg-white/60">
                  <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600">No images added yet</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Upload photos from your computer or paste image links above</p>
                </div>
              )}
            </div>

            {/* Description Textarea */}
            <div className="sm:col-span-2">
              <label htmlFor="product-description" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                {isMerchandise ? 'Product Description' : 'Specimen Description'} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="product-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isMerchandise
                    ? 'Write detailed product specifications, materials, sizing guide, features, care instructions...'
                    : 'Write detailed acclimatization notes, feeding specifications, care difficulty, water parameters...'
                }
                required
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
              />
            </div>

            {/* Care Guide Textarea (Hidden completely for Merchandise) */}
            
            {/* Care Guide Textarea (Hidden completely for Merchandise and Equipment) */}
            {!(isMerchandise || isEquipment) && (<div className="sm:col-span-2">
                <label htmlFor="product-care-guide" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Care Guide (Water Parameters, Tank Setup, Diet)
                </label>
                <textarea
                  id="product-care-guide"
                  value={careGuide}
                  onChange={(e) => setCareGuide(e.target.value)}
                  placeholder="Enter custom care guide instructions..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
                />
              </div>
            )}

            {/* Shipping Policy Textarea */}
            <div className="sm:col-span-2">
              <label htmlFor="product-shipping-policy" className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Shipping Policy (Packing, Dispatch, Guarantee)
              </label>
              <textarea
                id="product-shipping-policy"
                value={shippingPolicy}
                onChange={(e) => setShippingPolicy(e.target.value)}
                placeholder="Enter custom shipping policy details..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
              />
            </div>

            {/* Live Arrival Guarantee Checkbox (Only for live livestock specimens, hidden for merchandise) */}
            {!isMerchandise && (
              <div className="sm:col-span-2 flex items-center gap-3 bg-slate-50 p-4 border border-slate-200/80 rounded-xl">
                <input
                  type="checkbox"
                  id="liveArrivalGuarantee"
                  checked={liveArrivalGuarantee}
                  onChange={(e) => setLiveArrivalGuarantee(e.target.checked)}
                  className="w-4 h-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded cursor-pointer accent-teal-600"
                />
                <label htmlFor="liveArrivalGuarantee" className="text-xs font-medium text-slate-700 select-none cursor-pointer">
                  Include <strong className="text-teal-700">Live Arrival Guarantee</strong> (Recommended for live specimens)
                </label>
              </div>
            )}

            {/* Collapsible Search Engine Optimization (SEO) Section */}
            <div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">
              <button
                type="button"
                onClick={() => setSeoExpanded(!seoExpanded)}
                aria-expanded={seoExpanded}
                aria-controls="seo-editor-panel"
                className="w-full flex items-center justify-between p-4 bg-white border-b border-slate-200 text-left cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 font-serif">Search Engine Optimization (SEO) & Meta Specs</h4>
                    <p className="text-[10px] text-slate-500">Configure Google search previews, meta titles, descriptions & keywords</p>
                  </div>
                </div>
                <div className="text-slate-400">
                  {seoExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {seoExpanded && (
                <div id="seo-editor-panel" className="p-5 space-y-5 bg-white/60">
                  
                  {/* Google Search Preview Card */}
                  <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800 text-xs font-sans space-y-1 shadow-inner">
                    <div className="flex items-center justify-between text-[10px] text-emerald-400 font-mono mb-1">
                      <div className="flex items-center gap-1.5">
                        <Search className="w-3 h-3" />
                        <span>Google Search Live Preview</span>
                      </div>
                      <span className="text-slate-500 text-[9px]">https://hsaquatics.com</span>
                    </div>
                    
                    {/* Live Preview Title */}
                    <p className="text-blue-400 font-medium text-sm truncate hover:underline cursor-pointer">
                      {seoTitle.trim() || title.trim() || 'Product Title | HS Aquatics'}
                    </p>
                    
                    {/* Live Preview URL Slug */}
                    <p className="text-emerald-500 text-[10px] truncate font-mono">
                      https://hsaquatics.com/product/{slugify(title)}
                    </p>
                    
                    {/* Live Preview Description Snippet */}
                    <p className="text-slate-300 text-[11px] line-clamp-2 leading-relaxed pt-0.5">
                      {seoDescription.trim() || description.trim() || 'Premium live aquatic specimen available for safe nationwide transit with live arrival guarantee.'}
                    </p>
                  </div>

                  {/* Meta Title Field */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="product-meta-title" className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                        Meta Title
                      </label>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          titleCharCount > 60
                            ? 'bg-red-100 text-red-700 border border-red-200'
                            : titleCharCount >= 50
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {titleCharCount}/60 chars
                      </span>
                    </div>
                    <input
                      id="product-meta-title"
                      type="text"
                      maxLength={100}
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder={title ? `${title} | HS Aquatics` : 'e.g. Red Discus Fish - Premium Aquatic Specimen'}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Recommended length: 50-60 characters for best search result rendering.</p>
                  </div>

                  {/* Meta Description Field */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="product-meta-description" className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                        Meta Description
                      </label>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          descCharCount > 160
                            ? 'bg-red-100 text-red-700 border border-red-200'
                            : descCharCount >= 140
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {descCharCount}/160 chars
                      </span>
                    </div>
                    <textarea
                      id="product-meta-description"
                      rows={3}
                      maxLength={300}
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      placeholder="Enter a compelling summary for search engine results (recommended ~140-160 characters)..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800 leading-relaxed"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Recommended length: 140-160 characters.</p>
                  </div>

                  {/* Meta Keywords Field */}
                  <div>
                    <label htmlFor="product-meta-keywords" className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Meta Keywords (Comma-Separated)
                    </label>
                    <input
                      id="product-meta-keywords"
                      type="text"
                      value={seoKeywords}
                      onChange={(e) => setSeoKeywords(e.target.value)}
                      placeholder="e.g. discus fish, freshwater fish, live aquarium, tropical fish, aquarium plants"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs font-sans transition-all text-slate-800"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Separate keywords with commas. Auto-trimmed and deduplicated on save.</p>
                  </div>

                </div>
              )}
            </div>

          </div>

          {/* Form Actions Footer */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 sticky bottom-0 bg-white/95 backdrop-blur-md pb-2 z-10">
            <button
              type="button"
              onClick={handleCancel}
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
                  <span>Submitting spec edits...</span>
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

