import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { toast } from 'react-toastify';
import {
  getAvailableStock,
  isProductOutOfStock,
  isVariantOutOfStock,
} from '../data/catalog';
import { fetchProductDetails, STOCK_UPDATED_EVENT } from '../services/api';

// 1. Context create করা
const CartContext = createContext();

const CART_STORAGE_KEY = 'hb_cart_items_v1';

const readStoredCart = () => {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const buildCartKey = item => `${item.id}_${item.variant_id ?? 'default'}`;

const getVariantsSignature = variants =>
  Array.isArray(variants)
    ? variants
        .map(v => `${v.id}:${v.name}:${v.price}:${v.stock_quantity}`)
        .join('|')
    : '';

const applyVariantToItem = (item, variant) => {
  const unitPrice = Number(
    variant.price ?? item.sale_price ?? item.discountPrice ?? item.price ?? 0
  );
  const stockQty =
    variant.stock_quantity !== undefined && variant.stock_quantity !== null
      ? Number(variant.stock_quantity)
      : null;
  const inStock = !isVariantOutOfStock(variant);
  const currentQty = Math.max(1, Number(item.quantity || 1));
  const nextQty =
    stockQty !== null && stockQty > 0
      ? Math.min(currentQty, stockQty)
      : currentQty;

  return {
    ...item,
    image: variant.image || item.image,
    sale_price: unitPrice,
    discountPrice: unitPrice,
    variant_id: variant.id,
    variant_name: variant.name,
    cartKey: `${item.id}_${variant.id}`,
    stock_quantity: stockQty,
    in_stock: inStock,
    quantity: nextQty,
  };
};

const mergeCartItems = items => {
  const merged = [];
  const indexByKey = new Map();

  for (const item of items) {
    const key = item.cartKey || buildCartKey(item);
    if (!indexByKey.has(key)) {
      indexByKey.set(key, merged.length);
      merged.push({ ...item, cartKey: key });
    } else {
      const idx = indexByKey.get(key);
      const existing = merged[idx];
      const combinedQty =
        Number(existing.quantity || 1) + Number(item.quantity || 1);
      const avail = getAvailableStock(item);
      const nextQty =
        avail !== null && avail > 0
          ? Math.min(combinedQty, avail)
          : combinedQty;
      merged[idx] = {
        ...existing,
        ...item,
        cartKey: key,
        quantity: nextQty,
      };
    }
  }
  return merged;
};

// 2. Provider তৈরি করা
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readStoredCart);
  const [showCart, setShowCart] = useState(false);
  const cartItemsRef = useRef(cartItems);
  cartItemsRef.current = cartItems;

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota or private browsing errors.
    }
  }, [cartItems]);

  const syncCartStock = useCallback(async () => {
    const current = cartItemsRef.current;
    if (!current.length) return current;

    const uniqueKeys = Array.from(
      new Set(current.map(item => String(item.slug || item.id)))
    );

    const results = await Promise.allSettled(
      uniqueKeys.map(key => fetchProductDetails(key, { forceRefresh: true }))
    );

    const detailsByKey = new Map();
    uniqueKeys.forEach((key, index) => {
      const res = results[index];
      if (res.status === 'fulfilled' && res.value) {
        detailsByKey.set(key, res.value);
      }
    });

    if (detailsByKey.size === 0) return current;

    let changed = false;
    const mappedItems = current.map(item => {
      const details = detailsByKey.get(String(item.slug || item.id));
      if (!details) return item;

      const latestVariants = Array.isArray(details.variants)
        ? details.variants
        : [];
      const latestType = details.product_type || item.product_type;
      const variantsChanged =
        getVariantsSignature(item.variants) !==
        getVariantsSignature(latestVariants);

      // Auto-select the sole variant for items added before variant selection was enforced.
      if (!item.variant_id && latestVariants.length === 1) {
        changed = true;
        return applyVariantToItem(
          {
            ...item,
            product_type: latestType,
            variants: latestVariants,
          },
          latestVariants[0]
        );
      }

      let nextStock = details.stock_quantity;
      let nextInStock = !isProductOutOfStock(details);
      let nextPrice = item.sale_price;
      let nextDiscountPrice = item.discountPrice;

      if (item.variant_id && latestVariants.length > 0) {
        const matched = latestVariants.find(
          v => Number(v.id) === Number(item.variant_id)
        );
        if (matched) {
          nextStock = Number(matched.stock_quantity ?? 0);
          nextInStock = !isVariantOutOfStock(matched);
          const matchedPrice = Number(matched.price ?? item.sale_price ?? item.price ?? 0);
          nextPrice = matchedPrice;
          nextDiscountPrice = matchedPrice;
        } else {
          nextStock = 0;
          nextInStock = false;
        }
      } else if (latestVariants.length > 0) {
        nextStock = getAvailableStock(details);
        nextInStock = !isProductOutOfStock(details);
      }

      if (
        item.stock_quantity !== nextStock ||
        item.in_stock !== nextInStock ||
        item.product_type !== latestType ||
        item.sale_price !== nextPrice ||
        item.discountPrice !== nextDiscountPrice ||
        variantsChanged
      ) {
        changed = true;
        return {
          ...item,
          product_type: latestType,
          variants: latestVariants,
          sale_price: nextPrice,
          discountPrice: nextDiscountPrice,
          stock_quantity: nextStock,
          in_stock: nextInStock,
        };
      }
      return item;
    });

    const nextItems = changed ? mergeCartItems(mappedItems) : current;
    if (changed) {
      setCartItems(nextItems);
    }
    return nextItems;
  }, []);

  useEffect(() => {
    const handleStockUpdated = () => {
      syncCartStock().catch(() => {});
    };
    window.addEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    return () => {
      window.removeEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    };
  }, [syncCartStock]);

  useEffect(() => {
    if (showCart && cartItemsRef.current.length > 0) {
      syncCartStock().catch(() => {});
    }
  }, [showCart, syncCartStock]);

  // Add item to cart with duplicate and stock check
  const addToCart = (product, quantity = 1) => {
    if (isProductOutOfStock(product)) {
      toast.error('দুঃখিত, এই পণ্যটি বর্তমানে স্টক আউট।');
      return;
    }

    const qty = Math.max(1, Number(quantity) || 1);
    const cartKey = buildCartKey(product);
    const availableStock = getAvailableStock(product);
    const existing = cartItemsRef.current.find(
      item => (item.cartKey || buildCartKey(item)) === cartKey
    );
    const existingQty = existing ? Number(existing.quantity || 1) : 0;

    if (availableStock !== null && existingQty >= availableStock) {
      toast.warning(`এই পণ্যটির সর্বোচ্চ ${availableStock}টি স্টকে আছে।`);
      setShowCart(true);
      return;
    }

    const targetQty =
      availableStock !== null
        ? Math.min(availableStock, existingQty + qty)
        : existingQty + qty;

    setCartItems(prev => {
      const exists = prev.find(
        item => (item.cartKey || buildCartKey(item)) === cartKey
      );
      if (exists) {
        return prev.map(item =>
          (item.cartKey || buildCartKey(item)) === cartKey
            ? {
                ...item,
                stock_quantity: product.stock_quantity ?? item.stock_quantity,
                in_stock: product.in_stock ?? item.in_stock,
                quantity: targetQty,
              }
            : item
        );
      }
      return [...prev, { ...product, cartKey, quantity: targetQty }];
    });

    if (targetQty < existingQty + qty) {
      toast.info(`সর্বোচ্চ ${availableStock}টি কার্টে যোগ করা হয়েছে।`);
    } else {
      toast.success(`${product.title || product.name} added to cart!`);
    }
    setShowCart(true);
  };

  // remove from cart function
  const removeFromCart = targetKey => {
    setCartItems(prev =>
      prev.filter(
        item =>
          (item.cartKey || buildCartKey(item)) !== targetKey &&
          item.id !== targetKey
      )
    );
  };

  // Update item quantity
  const updateQuantity = (targetKey, quantity) => {
    if (quantity <= 0) {
      removeFromCart(targetKey);
      return;
    }

    const targetItem = cartItemsRef.current.find(
      item =>
        (item.cartKey || buildCartKey(item)) === targetKey ||
        item.id === targetKey
    );

    let nextQuantity = quantity;
    if (targetItem) {
      const availableStock = getAvailableStock(targetItem);
      if (availableStock !== null) {
        if (availableStock <= 0) {
          toast.error('দুঃখিত, এই পণ্যটি স্টক আউট।');
          return;
        }
        if (quantity > availableStock) {
          toast.warning(`সর্বোচ্চ ${availableStock}টি স্টকে আছে।`);
          nextQuantity = availableStock;
        }
      }
    }

    setCartItems(prev =>
      prev.map(item =>
        (item.cartKey || buildCartKey(item)) === targetKey ||
        item.id === targetKey
          ? { ...item, quantity: nextQuantity }
          : item
      )
    );
  };

  // Update selected variant for a cart item (merging if duplicate variant exists)
  const updateItemVariant = useCallback((targetKey, variant) => {
    if (!variant) return;
    if (isVariantOutOfStock(variant)) {
      toast.error('দুঃখিত, এই অপশনটি বর্তমানে স্টক আউট।');
      return;
    }
    setCartItems(prev => {
      const updated = prev.map(item =>
        (item.cartKey || buildCartKey(item)) === targetKey
          ? applyVariantToItem(item, variant)
          : item
      );
      return mergeCartItems(updated);
    });
  }, []);

  const clearCart = () => setCartItems([]);

  const totalQuantity = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalQuantity,
        showCart,
        setShowCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateItemVariant,
        clearCart,
        syncCartStock,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// custom hook
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
