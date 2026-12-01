import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const CartContext = createContext();
const CART_STORAGE_KEY = 'hello_bazar_cart';

const buildCartKey = item => `${item.id}_${item.variant_id ?? 'default'}`;

const loadInitialCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(item => ({
          ...item,
          cartKey: item.cartKey || buildCartKey(item),
        }))
      : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(loadInitialCart);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1);
    const cartKey = buildCartKey(product);

    setCartItems(prev => {
      const exists = prev.find(
        item => (item.cartKey || buildCartKey(item)) === cartKey
      );
      if (exists) {
        return prev.map(item =>
          (item.cartKey || buildCartKey(item)) === cartKey
            ? { ...item, quantity: (item.quantity || 1) + qty }
            : item
        );
      }
      return [...prev, { ...product, cartKey, quantity: qty }];
    });

    toast.success(
      `${product.title || product.name}${
        product.variant_name ? ` (${product.variant_name})` : ''
      } added to cart!`
    );
    setShowCart(true);
  };

  const removeFromCart = targetKey => {
    setCartItems(prev =>
      prev.filter(
        item =>
          (item.cartKey || buildCartKey(item)) !== targetKey &&
          item.id !== targetKey
      )
    );
  };

  const updateQuantity = (targetKey, quantity) => {
    if (quantity <= 0) {
      removeFromCart(targetKey);
      return;
    }

    setCartItems(prev =>
      prev.map(item =>
        (item.cartKey || buildCartKey(item)) === targetKey ||
        item.id === targetKey
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
