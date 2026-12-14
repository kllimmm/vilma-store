/**
 * Format a numeric value as Philippine Peso (₱).
 * Always uses 2 decimal places for consistent price comparison.
 */
export function formatPeso(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '₱0.00';
  return `₱${numeric.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format an ISO timestamp into a readable Philippine-friendly date and time.
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Format an ISO timestamp into a compact date (e.g., "Dec 14, 2026").
 */
export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Determine whether a timestamp is within the past N days (default 7 days).
 */
export function isWithinDays(isoString, days = 7, referenceDate = new Date()) {
  if (!isoString) return false;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return false;
  const diffMs = referenceDate.getTime() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

/**
 * A product is considered "Recently Updated" when its price or record was updated
 * after creation and within the last 7 days.
 */
export function isRecentlyUpdated(product, days = 7, referenceDate = new Date()) {
  if (!product) return false;
  const updated = product.price_updated_at || product.updated_at;
  if (!updated) return false;

  const createdMs = product.created_at ? new Date(product.created_at).getTime() : 0;
  const updatedMs = new Date(updated).getTime();
  if (Number.isNaN(updatedMs)) return false;

  // Treat as updated if updated at least 60 seconds after initial creation
  const wasModifiedAfterCreate = updatedMs - createdMs > 60 * 1000;
  return wasModifiedAfterCreate && isWithinDays(updated, days, referenceDate);
}

/**
 * Generate a URL-safe slug from a category name.
 */
export function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Build a shareable absolute product URL.
 */
export function getProductShareUrl(productId) {
  if (typeof window === 'undefined') return `/product/${productId}`;
  return `${window.location.origin}/product/${productId}`;
}
