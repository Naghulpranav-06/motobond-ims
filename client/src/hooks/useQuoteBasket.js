import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../components/ToastProvider.jsx';

const STORAGE_KEY = 'motobond_quote_basket';
export const MAX_BASKET_SKUS = 20;

export function useQuoteBasket() {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_BASKET_SKUS) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const hasSku = useCallback(
    (sku) => items.some((item) => item.sku === sku),
    [items]
  );

  const toggleItem = useCallback(
    (product) => {
      if (!product?.sku) return;
      setItems((prev) => {
        const exists = prev.some((i) => i.sku === product.sku);
        if (exists) {
          return prev.filter((i) => i.sku !== product.sku);
        }
        if (prev.length >= MAX_BASKET_SKUS) {
          showToast({
            variant: 'warning',
            title: `Quote Basket Limit (${MAX_BASKET_SKUS} SKUs)`,
            description:
              'Remove an item before adding another SKU to this enquiry.',
          });
          return prev;
        }
        return [
          ...prev,
          {
            productId: product._id,
            sku: product.sku,
            name: product.name,
            category: product.category,
            widthMm: product.widthMm,
            thicknessMm: product.thicknessMm,
          },
        ];
      });
    },
    [showToast]
  );

  const removeItem = useCallback((sku) => {
    setItems((prev) => prev.filter((i) => i.sku !== sku));
  }, []);

  const clearBasket = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    hasSku,
    toggleItem,
    removeItem,
    clearBasket,
    maxItems: MAX_BASKET_SKUS,
  };
}
