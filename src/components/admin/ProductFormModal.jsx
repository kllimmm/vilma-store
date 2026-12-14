import { useEffect, useState } from 'react';
import { Upload, X, Star, Image as ImageIcon, Trash2, Clock } from 'lucide-react';
import { validateImageFile } from '../../utils/image';
import { formatDateTime } from '../../utils/format';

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

  useEffect(() => {
    if (!open) return;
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
  }, [open, product, categories]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setFormError(validation.error);
      e.target.value = '';
      return;
    }

    setFormError('');
    setImageFile(file);
    setRemoveExistingImage(false);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div>
            <h2
              id="product-form-title"
              className="text-lg font-bold text-[#0F172A]"
            >
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h2>
            {isEditing && product.updated_at && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                Last updated: {formatDateTime(product.price_updated_at || product.updated_at)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close product form"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {formError}
            </div>
          )}

          {/* Product image upload */}
          <div>
            <label className="block text-sm font-semibold text-[#0F172A]">
              Product Image
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Upload a JPG, PNG, or WebP photo from your phone or computer (max 5 MB).
            </p>

            <div className="mt-2.5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex h-28 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Product preview"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-blue-300" />
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-[#EFF6FF] px-4 py-2.5 text-sm font-semibold text-[#2563EB] hover:bg-blue-100 transition-colors">
                  <Upload className="h-4 w-4" />
                  <span>{previewUrl ? 'Replace Image' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {previewUrl && (
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Product Name */}
          <div>
            <label
              htmlFor="product-name"
              className="block text-sm font-semibold text-[#0F172A]"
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
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-100"
            />
          </div>

          {/* Price & Category */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-semibold text-[#0F172A]"
              >
                Price (₱ PHP) <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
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
                  className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-8 pr-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="block text-sm font-semibold text-[#0F172A]"
              >
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="product-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-100"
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
              className="block text-sm font-semibold text-[#0F172A]"
            >
              Description <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </label>
            <textarea
              id="product-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Size, pack details, or quick price note..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-100"
            />
          </div>

          {/* Featured toggle */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 hover:border-blue-200 transition-colors">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <div className="text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <Star className="h-4 w-4 text-[#2563EB]" />
                Highlight as Featured Product
              </span>
              <p className="mt-0.5 text-xs text-slate-500">
                Shows a &ldquo;Featured Product&rdquo; badge for low-price or popular store staples.
              </p>
            </div>
          </label>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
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
