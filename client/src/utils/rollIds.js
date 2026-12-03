/**
 * Generate unique rollId codes for newly received rolls of a product SKU.
 */
export function buildUniqueRollIds(productSku, rollCount) {
  const count = Math.min(Math.max(Number(rollCount) || 0, 0), 50);
  if (!productSku || count <= 0) return [];

  const skuToken = productSku.replace(/^MB-/i, '').replace(/[^A-Z0-9]/gi, '');
  const now = new Date();
  const stamp = [
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join('');

  return Array.from({ length: count }, (_, idx) => {
    const seq = String(idx + 1).padStart(2, '0');
    return `MB-${skuToken}-${stamp}-R${seq}`;
  });
}

export function formatINR(amount) {
  if (amount === null || amount === undefined || amount === '') return '—';
  const n = Number(amount);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
}

export const formatCurrency = formatINR;

export function pluralize(n, word, pluralWord = `${word}s`) {
  const count = Number(n || 0);
  return `${count} ${count === 1 ? word : pluralWord}`;
}
