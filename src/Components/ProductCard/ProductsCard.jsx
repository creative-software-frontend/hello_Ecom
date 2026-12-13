import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingCart } from 'react-icons/fa';
import { MdOutlineShoppingBag } from 'react-icons/md';
import { useCart } from '../../Context/CartContext';
import {
  handleImageError,
  isProductOutOfStock,
  resolveImageUrl,
} from '../../data/catalog';
import OrderModal from '../Modal/OrderModal';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  // Calculate discount if sale_price exists and is lower than price
  const discount =
    product.sale_price && product.price > product.sale_price
      ? Math.round(((product.price - product.sale_price) / product.price) * 100)
      : 0;

  const detailPath = `/product-details/${product.slug || product.id}`;
  const outOfStock = isProductOutOfStock(product);

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col h-full">
      <Link
        to={detailPath}
        className="flex-1 flex flex-col"
      >
        {/* Product Image */}
        <div className="relative overflow-hidden">
          <img
            src={resolveImageUrl(product.image, 'product')}
            alt={product.title || product.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className={`w-full h-56 object-cover transition-transform duration-500 hover:scale-105 ${
              outOfStock ? 'opacity-75' : ''
            }`}
          />
          {discount > 0 && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              {discount}% OFF
            </div>
          )}
          {outOfStock && (
            <div className="absolute top-3 right-3 bg-gray-900/85 text-white text-xs font-bold px-2.5 py-1 rounded">
              Stock Out
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="text-lg font-semibold text-text-2-500 mb-1 truncate">
            {(product.title || product.name)?.length > 30
              ? (product.title || product.name).slice(0, 29) + '...'
              : product.title || product.name}
          </h3>
          <p
            className="text-text-4-500 text-sm mb-3 line-clamp-2 h-10"
            dangerouslySetInnerHTML={{ __html: product.short_description }}
          />
          <div className="flex items-center mt-auto">
            {product.sale_price ? (
              <>
                <span className="text-2xl font-bold text-price-text-500">
                  ৳ {product.sale_price}
                </span>
                <span className="text-lg text-text-4-500 line-through ml-2">
                  ৳ {product.price}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-purple-700">
                ৳ {product.price}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Buttons */}
      <div className="px-4 pb-4 pt-1 flex items-center gap-3">
        {outOfStock ? (
          <button
            type="button"
            disabled
            className="w-full bg-gray-200 text-gray-500 border border-gray-300 py-2.5 px-3 rounded-lg text-sm font-semibold flex items-center justify-center cursor-not-allowed"
          >
            Stock Out
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setIsOrderModalOpen(true)}
              className="flex-1 bg-white text-sec-500 border border-sec-500 py-2.5 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-all duration-200 hover:bg-hover-500 cursor-pointer whitespace-nowrap"
            >
              <MdOutlineShoppingBag className="text-sm" />
              <span>Buy Now</span>
            </button>
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="flex-1 bg-sec-500 text-white py-2.5 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-all duration-200 hover:bg-sec-hover-500 cursor-pointer shadow-sm whitespace-nowrap"
            >
              <FaShoppingCart className="text-xs" />
              <span>Cart</span>
            </button>
          </>
        )}
      </div>

      {!outOfStock && isOrderModalOpen && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          product={product}
        />
      )}
    </div>
  );
};

export default ProductCard;
