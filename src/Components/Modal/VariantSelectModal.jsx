import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaShoppingCart } from 'react-icons/fa';
import {
  getAvailableStock,
  handleImageError,
  isVariantOutOfStock,
  resolveImageUrl,
} from '../../data/catalog';

const VariantSelectModal = ({ isOpen, onClose, product, onConfirm }) => {
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen || !product) {
      setSelectedVariant(null);
      setQuantity(1);
      return;
    }
    const list = Array.isArray(product.variants) ? product.variants : [];
    const def = list.find(v => !isVariantOutOfStock(v)) || list[0] || null;
    setSelectedVariant(def);
    setQuantity(1);
  }, [isOpen, product]);

  const outOfStock = selectedVariant
    ? isVariantOutOfStock(selectedVariant)
    : true;
  const availableStock = selectedVariant
    ? getAvailableStock(product, selectedVariant)
    : 0;

  useEffect(() => {
    if (outOfStock) {
      setQuantity(1);
    } else if (availableStock !== null && quantity > availableStock) {
      setQuantity(Math.max(1, availableStock));
    }
  }, [outOfStock, availableStock, quantity]);

  if (!isOpen || !product) return null;

  const unitPrice = selectedVariant
    ? Number(selectedVariant.price)
    : Number(product.sale_price ?? product.price ?? 0);

  return createPortal(
    <div
      className="fixed inset-0 backdrop-blur-xs bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg w-full max-w-md relative max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-primary-500 text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-semibold">অপশন নির্বাচন করুন</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-white hover:text-gray-200"
          >
            <FaTimes size={18} />
          </button>
        </div>

        <div className="p-5">
          {/* Product summary */}
          <div className="flex gap-4 pb-4 border-b">
            <img
              src={resolveImageUrl(
                selectedVariant?.image || product.image,
                'product'
              )}
              alt={product.title || product.name}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-20 h-20 object-cover rounded-md bg-gray-100 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-text-2-500 truncate">
                {product.title || product.name}
              </h3>
              <p className="text-lg font-bold text-sec-500 mt-1">
                ৳ {unitPrice.toFixed(2)}
              </p>
              {outOfStock ? (
                <span className="inline-block mt-1 bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded">
                  Stock Out
                </span>
              ) : (
                availableStock !== null && (
                  <span className="inline-block mt-1 bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded">
                    In Stock ({availableStock})
                  </span>
                )
              )}
            </div>
          </div>

          {/* Variants */}
          <div className="mt-4">
            <p className="text-sm font-medium text-text-2-500 mb-2">
              ভ্যারিয়েন্ট (সাইজ / কালার):
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map(variant => {
                const out = isVariantOutOfStock(variant);
                const isSelected = selectedVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={out}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-sec-500 bg-green-50 text-sec-500'
                        : out
                          ? 'border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-sec-500'
                    }`}
                  >
                    {variant.name} (৳{variant.price})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm font-medium text-text-2-500">পরিমাণ:</span>
            <div className="flex items-center border rounded-md">
              <button
                type="button"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="px-3 py-1.5 text-gray-600 hover:text-sec-500 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span className="px-4 py-1.5 border-l border-r text-sm font-medium">
                {quantity}
              </span>
              <button
                type="button"
                disabled={
                  outOfStock ||
                  (availableStock !== null && quantity >= availableStock)
                }
                onClick={() =>
                  setQuantity(prev =>
                    availableStock !== null
                      ? Math.min(availableStock, prev + 1)
                      : prev + 1
                  )
                }
                className="px-3 py-1.5 text-gray-600 hover:text-sec-500 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2.5 rounded-md font-medium transition-colors"
            >
              বাতিল
            </button>
            <button
              type="button"
              disabled={!selectedVariant || outOfStock}
              onClick={() => {
                if (selectedVariant && !outOfStock) {
                  onConfirm(selectedVariant, quantity);
                }
              }}
              className="flex-1 bg-primary-500 hover:bg-sec-hover-500 disabled:opacity-60 disabled:cursor-not-allowed text-white py-2.5 rounded-md font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <FaShoppingCart size={14} />
              <span>কার্টে যোগ করুন</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VariantSelectModal;
