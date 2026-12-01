import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaShoppingCart } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useCart } from '../../Context/CartContext';
import { handleImageError, resolveImageUrl } from '../../data/catalog';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const detailPath = `/product-details/${product.slug || product.id}`;
  const discount =
    product.discount_percent > 0
      ? product.discount_percent
      : product.sale_price && product.price > product.sale_price
        ? Math.round(
            ((product.price - product.sale_price) / product.price) * 100
          )
        : 0;

  const isOutOfStock =
    product.in_stock === false ||
    (product.stock_quantity !== null &&
      product.stock_quantity !== undefined &&
      product.stock_quantity <= 0);

  const handleQuickCart = () => {
    if (isOutOfStock) {
      toast.warning('This product is currently out of stock.');
      return;
    }
    if (product.product_type === 'variant') {
      toast.info('Please select your preferred variant first.');
      navigate(detailPath);
      return;
    }
    addToCart(product, 1);
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col h-full">
      <Link to={detailPath} className="flex-1 flex flex-col">
        {/* Product Image */}
        <div className="relative overflow-hidden">
          <img
            src={resolveImageUrl(product.image, 'product')}
            alt={product.title || product.name}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-56 object-cover transition-transform duration-500 hover:scale-105"
          />
          {discount > 0 && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              {discount}% OFF
            </div>
          )}
          {product.badge && (
            <div className="absolute top-3 right-3 bg-sec-500 text-white text-xs font-semibold px-2 py-1 rounded">
              {product.badge}
            </div>
          )}
          {isOutOfStock && (
            <div className="absolute bottom-2 left-3 bg-gray-800/80 text-white text-xs font-semibold px-2 py-1 rounded">
              Out of Stock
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
              <span className="text-2xl font-bold text-sec-500">
                ৳ {product.price}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Buttons */}
      <div className="px-4 pb-4 pt-1 flex items-center gap-3">
        <Link
          to={detailPath}
          className="flex-1 bg-white text-sec-500 border border-sec-500 py-2.5 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-all duration-200 hover:bg-hover-500"
        >
          <FaEye className="text-xs" />
          <span>View</span>
        </Link>
        <button
          onClick={handleQuickCart}
          disabled={isOutOfStock}
          className="flex-1 bg-sec-500 text-white py-2.5 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-all duration-200 hover:bg-sec-hover-500 cursor-pointer shadow-sm disabled:opacity-50"
        >
          <FaShoppingCart className="text-xs" />
          <span>{product.product_type === 'variant' ? 'Option' : 'Cart'}</span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
