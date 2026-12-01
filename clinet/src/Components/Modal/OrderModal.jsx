import React from 'react';
import { useNavigate } from 'react-router-dom';
import { handleImageError, resolveImageUrl } from '../../data/catalog';
import OrderCheckoutForm from './OrderCheckoutForm';

const OrderModal = ({
  isOpen,
  onClose,
  product,
  selectedVariant = null,
  quantity = 1,
}) => {
  const navigate = useNavigate();

  if (!isOpen || !product) return null;

  const unitPrice = selectedVariant
    ? Number(selectedVariant.price)
    : Number(product.sale_price ?? product.price ?? 0);
  const qty = Math.max(1, Number(quantity) || 1);
  const subtotal = unitPrice * qty;

  const headerContent = (
    <div className="p-5 flex gap-4 border-b bg-gray-50">
      <img
        src={resolveImageUrl(
          selectedVariant?.image || product.image,
          'product'
        )}
        alt={product.title || product.name}
        referrerPolicy="no-referrer"
        onError={handleImageError}
        className="w-20 h-20 object-cover rounded-md border"
      />
      <div className="flex-1">
        <h3 className="font-semibold text-text-2-500">
          {product.title || product.name}
        </h3>
        {selectedVariant?.name && (
          <p className="text-xs text-gray-500 mt-0.5">
            Variant: {selectedVariant.name}
          </p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-gray-600 text-sm font-medium">{qty}x</span>
          <span className="text-lg font-semibold text-sec-500">
            ৳ {unitPrice.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );

  const handleOrderSuccess = (apiOrder, formData, deliveryCharge) => {
    const orderState = {
      order: apiOrder,
      customer: formData,
      product: {
        ...product,
        variant_name: selectedVariant?.name ?? null,
        image: selectedVariant?.image || product.image,
        sale_price: unitPrice,
        quantity: qty,
      },
      deliveryCharge,
    };
    try {
      sessionStorage.setItem('last_placed_order', JSON.stringify(orderState));
    } catch {
      // Ignore storage error
    }
    onClose();
    navigate('/single-order', { state: orderState });
  };

  return (
    <OrderCheckoutForm
      title="অর্ডার করুন"
      submitLabel="অর্ডার করুন"
      subtotal={subtotal}
      itemsPayload={[
        {
          product_id: product.id,
          variant_id: selectedVariant?.id ?? null,
          qty,
        },
      ]}
      onClose={onClose}
      onOrderSuccess={handleOrderSuccess}
      headerContent={headerContent}
    />
  );
};

export default OrderModal;
