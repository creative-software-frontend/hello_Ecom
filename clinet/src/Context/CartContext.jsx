import React, { createContext, useContext, useState } from 'react';
import { toast } from 'react-toastify';

// 1. Context create করা
const CartContext = createContext();

const buildCartKey = item => `${item.id}_${item.variant_id ?? 'default'}`;

// 2. Provider তৈরি করা
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);

  // Add item to cart with duplicate check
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
    toast.success(`${product.title || product.name} added to cart!`);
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

    setCartItems(prev =>
      prev.map(item =>
        (item.cartKey || buildCartKey(item)) === targetKey ||
        item.id === targetKey
          ? { ...item, quantity }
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// custom hook
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
