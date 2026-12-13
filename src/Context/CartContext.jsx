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
    const nextItems = current.map(item => {
      const details = detailsByKey.get(String(item.slug || item.id));
      if (!details) return item;

      let nextStock = details.stock_quantity;
      let nextInStock = !isProductOutOfStock(details);

      if (item.variant_id && Array.isArray(details.variants)) {
        const matched = details.variants.find(
          v => Number(v.id) === Number(item.variant_id)
        );
        if (matched) {
          nextStock = Number(matched.stock_quantity ?? 0);
          nextInStock = !isVariantOutOfStock(matched);
        } else {
          nextStock = 0;
          nextInStock = false;
        }
      } else if (Array.isArray(details.variants) && details.variants.length > 0) {
        nextStock = getAvailableStock(details);
        nextInStock = !isProductOutOfStock(details);
      }

      if (
        item.stock_quantity !== nextStock ||
        item.in_stock !== nextInStock
      ) {
        changed = true;
        return {
          ...item,
          stock_quantity: nextStock,
          in_stock: nextInStock,
        };
      }
      return item;
    });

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
