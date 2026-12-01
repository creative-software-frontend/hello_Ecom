import React from 'react';
import { FaTrash } from 'react-icons/fa';
import { useCart } from '../../Context/CartContext';
import { useNavigate } from 'react-router-dom';
import { handleImageError, resolveImageUrl } from '../../data/catalog';
import OrderCheckoutForm from './OrderCheckoutForm';

const CheckoutModal = ({ isOpen, onClose, cartItems }) => {
  const { removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((total, item) => {
    const price = Number(
      item.sale_price ?? item.discountPrice ?? item.price ?? 0
    );
    const qty = Number(item.quantity ?? 1);
    return total + price * qty;
  }, 0);

  const getKey = item =>
    item.cartKey || `${item.id}_${item.variant_id ?? 'default'}`;

  const headerContent = (
    <div className="max-h-60 overflow-y-auto border-b">
      {cartItems.map(item => {
        const key = getKey(item);
        const unitPrice = Number(
          item.sale_price ?? item.discountPrice ?? item.price ?? 0
        );
        const qty = Number(item.quantity || 1);

        return (
          <div
            key={key}
            className="flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
          >
            <div className="flex-shrink-0 w-14 h-14 bg-gray-200 rounded-md overflow-hidden">
              <img
                src={resolveImageUrl(item.image, 'product')}
                alt={item.title || item.name}
                referrerPolicy="no-referrer"
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="ml-3 flex-1 min-w-0">
              <h5 className="text-sm font-medium text-gray-800 truncate">
                {item.title || item.name}
              </h5>
              <p className="text-xs text-gray-500">
                {item.variant_name ||
                  item.brand?.name ||
                  item.brand ||
                  item.category?.name ||
                  item.category ||
                  'Natural Product'}
              </p>
              <div className="flex items-center justify-between mt-1 text-sm">
                <span>
                  <span className="mr-3 text-gray-500">x {qty}</span>
                  <span className="font-semibold text-sec-500">
                    ৳ {(unitPrice * qty).toFixed(2)}
                  </span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => removeFromCart(key)}
              className="ml-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors flex items-center gap-1 text-xs"
              aria-label="Remove item"
            >
              <span>Delete</span>
              <FaTrash size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );

  const handleOrderSuccess = (apiOrder, formData, deliveryCharge) => {
    const orderState = {
      order: apiOrder,
      customer: formData,
      cartItems,
      deliveryCharge,
    };
    try {
      sessionStorage.setItem('last_placed_order', JSON.stringify(orderState));
    } catch {
      // Ignore storage error
    }
    clearCart();
    onClose();
    navigate('/checkout-order', { state: orderState });
  };

  return (
    <OrderCheckoutForm
      title="অর্ডার সম্পূর্ণ করুন"
      submitLabel="অর্ডার করুন"
      subtotal={subtotal}
      itemsPayload={cartItems.map(item => ({
        product_id: item.id,
        variant_id: item.variant_id ?? null,
        qty: item.quantity || 1,
      }))}
      onClose={onClose}
      onOrderSuccess={handleOrderSuccess}
      headerContent={headerContent}
    />
  );
};

export default CheckoutModal;
