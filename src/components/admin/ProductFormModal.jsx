import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { validateImageFile } from '../../utils/image';
import { formatDateTime, formatPeso } from '../../utils/format';

export function ProductFormModal({
  open,
  product,
  categories,
  saving,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(product);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [formError, setFormError] = useState('');

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [streamVersion, setStreamVersion] = useState(0);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const cameraWantRef = useRef(false);
  const cameraInputRef = useRef(null);

  const stopCamera = useCallback(() => {
    cameraWantRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraReady(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      return;
    }
    stopCamera();
    setFormError('');
    setImageFile(null);
    setRemoveExistingImage(false);

    if (product) {
      setName(product.name || '');
      setPrice(
        product.price !== undefined && product.price !== null
          ? String(product.price)
          : ''
      );
      setCategoryId(product.category_id || categories[0]?.id || '');
      setDescription(product.description || '');
      setIsFeatured(Boolean(product.is_featured));
      setPreviewUrl(product.image_url || null);
    } else {
      setName('');
      setPrice('');
      setCategoryId(categories[0]?.id || '');
      setDescription('');
      setIsFeatured(false);
      setPreviewUrl(null);
    }
  }, [open, product, categories, stopCamera]);

  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!cameraOpen || !video || !stream) return;
    video.srcObject = stream;
    if (typeof video.play === 'function') {
      const playResult = video.play();
      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(() => {});
      }
    }
  }, [cameraOpen, streamVersion]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleClose = useCallback(() => {
    if (saving) return;
    stopCamera();
    onClose();
  }, [onClose, saving, stopCamera]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (cameraOpen) {
        stopCamera();
      } else {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cameraOpen, handleClose, open, stopCamera]);

  if (!open) return null;

  const applySelectedImage = (file) => {
    setFormError('');
    setImageFile(file);
    setRemoveExistingImage(false);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setFormError(validation.error);
      e.target.value = '';
      return;
    }

    stopCamera();
    applySelectedImage(file);
    e.target.value = '';
  };

  const startCamera = async (mode) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    cameraWantRef.current = true;
    setFormError('');
    setCameraReady(false);
    setCameraOpen(true);

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode } },
          audio: false,
        });
      } catch (err) {
        if (
          err?.name === 'OverconstrainedError' ||
          err?.name === 'ConstraintNotSatisfiedError'
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw err;
        }
      }

      if (!cameraWantRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setStreamVersion((v) => v + 1);
    } catch (err) {
      stopCamera();
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setFormError(
          'Camera access was denied. Please allow camera permission or upload an image file.'
        );
      } else {
        setFormError(
          'Unable to open camera on this device. You can upload an image file instead.'
        );
      }
    }
  };

  const handleTakePhotoClick = () => {
    startCamera(facingMode);
  };

  const handleSwitchCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setFormError('Camera is still starting. Please wait a moment and try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFormError('Unable to capture photo on this browser.');
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setFormError('Could not capture photo from camera. Please try again.');
          return;
        }

        const file = new File([blob], `product-photo-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        const validation = validateImageFile(file);
        if (!validation.valid) {
          setFormError(validation.error);
          return;
        }

        applySelectedImage(file);
        stopCamera();
      },
      'image/jpeg',
      0.9
    );
  };

  const handleClearImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl(null);
    if (product?.image_url) {
      setRemoveExistingImage(true);
    }
  };

  const nudgePrice = (delta) => {
    const current = Number(price);
    const base = Number.isFinite(current) && price !== '' ? current : 0;
    const next = Math.max(0, Number((base + delta).toFixed(2)));
    setPrice(Number.isInteger(next) ? String(next) : next.toFixed(2));
  };

  const parsedPrice = Number(price);
  const hasValidLivePrice = price !== '' && Number.isFinite(parsedPrice) && parsedPrice >= 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setFormError('Please enter the product name.');
      return;
    }
    if (price === '' || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setFormError('Please enter a valid price in Philippine Peso (₱).');
      return;
    }
    if (!categoryId) {
      setFormError('Please select a product category.');
      return;
    }

    stopCamera();

    try {
      await onSubmit({
        name: trimmedName,
        price: numericPrice,
        categoryId,
        description,
        isFeatured,
        imageFile,
        removeExistingImage,
      });
    } catch (err) {
      setFormError(err.message || 'Unable to save product.');
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="ios-backdrop animate-backdrop-in fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="ios-modal animate-sheet-in flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px]">
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1.5 w-11 rounded-full bg-slate-300/80" />
        </div>

        {/* Sticky Glass Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100/90 bg-white/90 px-5 py-4 sm:px-6 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-md shadow-blue-500/25">
              {isEditing ? <Pencil className="h-4 w-4" /> : <Plus className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="product-form-title"
                  className="truncate text-lg font-extrabold tracking-tight text-[#0F172A]"
                >
                  {isEditing ? 'Edit Product' : 'Add New Product'}
                </h2>
                {hasValidLivePrice && (
                  <span className="hidden xs:inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-extrabold text-[#2563EB] ring-1 ring-blue-200/70">
                    {formatPeso(parsedPrice)}
                  </span>
                )}
              </div>
              {isEditing && product.updated_at ? (
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Last updated: {formatDateTime(product.price_updated_at || product.updated_at)}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-slate-500">
                  Fill in details or snap a quick photo below
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            aria-label="Close product form"
            className="ios-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100/90 text-slate-500 hover:bg-slate-200/80 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {formError && (
            <div
              role="alert"
              className="animate-pop-in rounded-2xl border border-red-200/90 bg-red-50/95 px-4 py-3 text-sm font-medium text-red-800 shadow-xs"
            >
              {formError}
            </div>
          )}

          {/* Product Photo Studio */}
          <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF]/70 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <label className="block text-sm font-bold text-[#0F172A]">
                  Product Image
                </label>
                <p className="mt-0.5 text-xs text-slate-500">
                  Take a quick photo or upload JPG, PNG, WebP (max 5 MB).
                </p>
              </div>
              {imageFile && (
                <span className="animate-pop-in inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <Check className="h-3 w-3" />
                  Photo ready
                </span>
              )}
            </div>

            <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="relative mx-auto sm:mx-0 flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bg-white p-2 shadow-sm ring-1 ring-slate-200/80">
                {previewUrl ? (
                  <img
                    key={previewUrl}
                    src={previewUrl}
                    alt="Product preview"
                    className="animate-pop-in h-full w-full rounded-xl object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5 text-blue-300">
                    <ImageIcon className="h-8 w-8" />
                    <span className="text-[11px] font-medium text-slate-400">No photo</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <button
                  type="button"
                  onClick={handleTakePhotoClick}
                  className="ios-press inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:from-blue-600 hover:to-blue-500"
                >
                  <Camera className="h-4 w-4" />
                  <span>Take Photo</span>
                </button>

                <label className="ios-press inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] shadow-xs hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB]">
                  <Upload className="h-4 w-4 text-[#2563EB]" />
                  <span>{previewUrl ? 'Replace Image' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-hidden="true"
                  tabIndex={-1}
                />

                {previewUrl && (
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="ios-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                )}
              </div>
            </div>

            {cameraOpen && (
              <div className="animate-pop-in mt-4 overflow-hidden rounded-2xl border border-blue-200/80 bg-slate-950 shadow-xl ring-1 ring-slate-900/20">
                <div className="relative aspect-video w-full bg-slate-950">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    onLoadedMetadata={() => setCameraReady(true)}
                    onCanPlay={() => setCameraReady(true)}
                    className="h-full w-full object-contain"
                  />

                  {/* Subtle viewfinder framing guides */}
                  <div className="pointer-events-none absolute inset-4">
                    <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-white/70" />
                    <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-white/70" />
                    <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-white/70" />
                    <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-white/70" />
                  </div>

                  <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    LIVE
                  </div>

                  {!cameraReady && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/80 text-xs font-medium text-slate-200">
                      <Loader2 className="h-5 w-5 animate-spin text-[#38BDF8]" />
                      Starting camera...
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/95 px-3.5 py-3">
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    className="ios-press inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Flip Camera
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="ios-press rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      disabled={!cameraReady}
                      className="ios-press inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/30 hover:brightness-105 disabled:opacity-50"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Capture Photo
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Product Name */}
          <div>
            <label
              htmlFor="product-name"
              className="block text-sm font-bold text-[#0F172A]"
            >
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Lucky Me! Pancit Canton Original 60g"
              className="ios-input mt-1.5 h-11 w-full rounded-xl border border-slate-200/80 px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Price & Category */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-bold text-[#0F172A]"
              >
                Price (₱ PHP) <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-[#2563EB]">
                  ₱
                </span>
                <input
                  id="product-price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="ios-input h-11 w-full rounded-xl border border-slate-200/80 pl-8 pr-3.5 text-base font-extrabold text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[-5, -1, 1, 5, 10].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => nudgePrice(delta)}
                    className="ios-press rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 shadow-2xs hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                  >
                    {delta > 0 ? `+₱${delta}` : `-₱${Math.abs(delta)}`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="block text-sm font-bold text-[#0F172A]"
              >
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="product-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="ios-input mt-1.5 h-11 w-full rounded-xl border border-slate-200/80 px-3 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="product-description"
              className="block text-sm font-bold text-[#0F172A]"
            >
              Description <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </label>
            <textarea
              id="product-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Size, pack details, or quick price note..."
              className="ios-input mt-1.5 w-full rounded-xl border border-slate-200/80 p-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Featured toggle */}
          <label
            className={`ios-press flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-3.5 transition-all ${
              isFeatured
                ? 'border-blue-300/90 bg-[#EFF6FF]/80 shadow-xs'
                : 'border-slate-200/80 bg-[#F8FAFC]/80 hover:border-blue-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  isFeatured
                    ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-500/25'
                    : 'bg-white text-slate-400 ring-1 ring-slate-200'
                }`}
              >
                {isFeatured ? <Sparkles className="h-4 w-4" /> : <Star className="h-4 w-4" />}
              </div>
              <div className="text-sm">
                <span className="font-bold text-[#0F172A]">
                  Highlight as Featured Product
                </span>
                <p className="mt-0.5 text-xs text-slate-500">
                  Shows a &ldquo;Featured Product&rdquo; badge for low-price or popular store staples.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="ios-toggle"
            />
          </label>

          {/* Sticky Footer Actions */}
          <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-slate-100/90 bg-white/90 px-5 py-4 sm:-mx-6 sm:px-6 backdrop-blur-xl">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="ios-press inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="ios-press inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:from-blue-600 hover:to-blue-500 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
