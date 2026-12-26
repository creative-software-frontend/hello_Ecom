import React, { useEffect, useMemo, useState } from 'react';
import { MdOutlineShoppingBag } from 'react-icons/md';
import {
  FaStar,
  FaRegStar,
  FaShoppingCart,
  FaTruck,
  FaUndo,
  FaShieldAlt,
} from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import OrderModal from '../../Components/Modal/OrderModal';
import { useCart } from '../../Context/CartContext';
import {
  getAvailableStock,
  handleImageError,
  isProductOutOfStock,
  isVariantOutOfStock,
  resolveImageUrl,
} from '../../data/catalog';
import { fetchProductDetails, STOCK_UPDATED_EVENT } from '../../services/api';

const ProductDetails = () => {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    let active = true;
    setQuantity(1);
    const loadProduct = async (forceRefresh = false) => {
      try {
        if (!forceRefresh) {
          setLoading(true);
          setError(null);
        }
        const resolved = await fetchProductDetails(id, { forceRefresh });
        if (!active) return;
        if (resolved) {
          setProduct(resolved);
          const variants = Array.isArray(resolved.variants)
            ? resolved.variants
            : [];
          const defaultVariant =
            variants.find(v => !isVariantOutOfStock(v)) ||
            variants[0] ||
            null;
          setSelectedVariant(prev => {
            if (forceRefresh && prev) {
              const updated = variants.find(
                v => Number(v.id) === Number(prev.id)
              );
              if (updated && !isVariantOutOfStock(updated)) return updated;
            }
            return defaultVariant;
          });
          setActiveImage(defaultVariant?.image || resolved.image || '');
        } else {
          setProduct(null);
          setError('Product not found.');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        if (active && !forceRefresh) {
          setProduct(null);
          setError('Failed to fetch product. Please try again.');
        }
      } finally {
        if (active && !forceRefresh) setLoading(false);
      }
    };

    loadProduct(false);

    const handleStockUpdated = () => {
      loadProduct(true);
    };
    window.addEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    return () => {
      active = false;
      window.removeEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    };
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const urls = [
      product.image,
      ...(Array.isArray(product.gallery) ? product.gallery : []),
      ...(Array.isArray(product.variants)
        ? product.variants.map(v => v.image).filter(Boolean)
        : []),
    ].filter(Boolean);
    return Array.from(new Set(urls));
  }, [product]);

  const renderRating = rating => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <FaStar key={i} className="text-yellow-400" />
        ) : (
          <FaRegStar key={i} className="text-yellow-400" />
        )
      );
    }
    return stars;
  };

  // Prepare product data for cart
  const getProductData = () => {
    if (!product) return null;

    const unitPrice = selectedVariant
      ? Number(selectedVariant.price)
      : Number(product.sale_price ?? product.price ?? 0);

    return {
      id: product.id,
      slug: product.slug,
      name: product.title,
      title: product.title,
      image: selectedVariant?.image || product.image,
      price: product.price,
      discountPrice: unitPrice,
      sale_price: unitPrice,
      brand: product.brand || product.category || 'Unknown Brand',
      product_type: product.product_type,
      variants: Array.isArray(product.variants) ? product.variants : [],
      variant_id: selectedVariant?.id ?? null,
      variant_name: selectedVariant?.name ?? null,
      stock_quantity: selectedVariant
        ? Number(selectedVariant.stock_quantity ?? 0)
        : product.stock_quantity,
      in_stock: selectedVariant
        ? !isVariantOutOfStock(selectedVariant)
        : !isProductOutOfStock(product),
    };
  };

  // Parse features from short_description or long_description
  const getFeatures = () => {
    if (!product) return [];

    try {
      if (Array.isArray(product.keyFeatures) && product.keyFeatures.length > 0) {
        return product.keyFeatures;
      }
      // Try to parse from short_description or create basic features
      if (product.short_description) {
        // Remove HTML tags and create features array
        const cleanDescription = product.short_description.replace(
          /<[^>]*>/g,
          ''
        );
        return cleanDescription
          .split('.')
          .filter(item => item.trim().length > 0);
      }
    } catch (err) {
      console.error('Error parsing features', err);
    }

    // Fallback features
    return [
      'High quality material',
      'Premium design',
      'Durable construction',
      'Excellent value for money',
    ];
  };

  const outOfStock = product
    ? isProductOutOfStock(product, selectedVariant)
    : false;
  const availableStock = product
    ? getAvailableStock(product, selectedVariant)
    : null;

  useEffect(() => {
    if (outOfStock) {
      setQuantity(1);
    } else if (availableStock !== null && quantity > availableStock) {
      setQuantity(Math.max(1, availableStock));
    }
  }, [outOfStock, availableStock, quantity]);

  if (loading) return <p className="text-center mt-20">Loading...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;
  if (!product) return <p className="text-center mt-20">Product not found.</p>;

  const features = getFeatures();

  const activePrice = selectedVariant
    ? Number(selectedVariant.price)
    : Number(product.sale_price ?? product.price ?? 0);
  const basePrice = Number(product.price ?? 0);
  const hasDiscount = activePrice > 0 && basePrice > activePrice;
  const discount = hasDiscount
    ? Math.round(((basePrice - activePrice) / basePrice) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li>
              <Link to="/" className="text-gray-500 hover:text-gray-700">
                Home
              </Link>
            </li>
            <li className="flex items-center">
              <span className="text-gray-400 mx-2">/</span>
              <span className="text-gray-700 font-medium">{product.title}</span>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
            {/* Product Image */}
            <div className="space-y-4">
              <div className="relative h-80 md:h-96 bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={resolveImageUrl(activeImage || product.image, 'product')}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                  className="w-full h-full object-contain"
                />
                {discount > 0 && (
                  <div className="absolute top-4 left-4 bg-red-500 text-white font-bold px-3 py-1 rounded-md">
                    {discount}% OFF
                  </div>
                )}
                {outOfStock && (
                  <div className="absolute top-4 right-4 bg-gray-900/85 text-white font-bold px-3 py-1 rounded-md">
                    Stock Out
                  </div>
                )}
              </div>
              {galleryImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-16 h-16 rounded-md overflow-hidden border-2 flex-shrink-0 ${
                        (activeImage || product.image) === imgUrl
                          ? 'border-sec-500'
                          : 'border-gray-200'
                      }`}
                    >
                      <img
                        src={resolveImageUrl(imgUrl, 'product')}
                        alt={`${product.title} ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="py-4">
              <h1 className="text-3xl font-bold text-text-2-500 mb-2">
                {product.title}
              </h1>

              {/* Rating */}
              <div className="flex items-center mb-4">
                <div className="flex mr-2">{renderRating(product.rating)}</div>
                <span className="text-text-4-500">
                  ({product.reviews} reviews )
                </span>
              </div>

              {/* Price */}
              <div className="mb-4">
                {hasDiscount ? (
                  <div className="flex items-center">
                    <span className="text-3xl font-bold text-text-2-500">
                      ৳ {activePrice}
                    </span>
                    <span className="text-xl text-text-4-500 line-through ml-3">
                      ৳ {basePrice}
                    </span>
                    <span className="ml-4 bg-green-100 text-green-600 px-2 py-1 rounded-md text-sm font-medium">
                      Save ৳ {(basePrice - activePrice).toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-purple-700">
                    ৳ {activePrice}
                  </span>
                )}
              </div>

              <div className="mb-6">
                {outOfStock ? (
                  <span className="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-md text-sm font-semibold">
                    Stock Out
                  </span>
                ) : (
                  availableStock !== null && (
                    <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-md text-sm font-medium">
                      In Stock ({availableStock} available)
                    </span>
                  )
                )}
              </div>

              {/* Description */}
              <div
                className="text-text-4-500 mb-6 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: product.long_description || '',
                }}
              />

              {/* Variants (when available from API) */}
              {Array.isArray(product.variants) && product.variants.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-text-2-500 mb-2">
                    Select Option:
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map(variant => {
                      const out = isVariantOutOfStock(variant);
                      const isSelected = selectedVariant?.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          disabled={out}
                          onClick={() => {
                            setSelectedVariant(variant);
                            if (variant.image) setActiveImage(variant.image);
                          }}
                          className={`px-3 py-1.5 rounded-md border text-sm font-medium ${
                            isSelected
                              ? 'border-sec-500 bg-green-50 text-sec-500'
                              : out
                                ? 'border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-sec-500'
                          }`}
                        >
                          {variant.name} (৳{variant.price})
                          {out ? ' - Stock Out' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Features */}
              <div className="mb-6">
                <h3 className="font-semibold text-text-2-500 mb-2">
                  Key Features:
                </h3>
                <ol className="list-disc list-inside text-text-2-500 space-y-1">
                  {features.map((feature, index) => (
                    <li key={index}>{feature.trim()}</li>
                  ))}
                </ol>
              </div>

              {/* Quantity + Buttons */}
              <div className="mb-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border rounded-md">
                    <button
                      type="button"
                      disabled={outOfStock || quantity <= 1}
                      className="px-3 py-2 text-gray-600 hover:text-purple-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    >
                      -
                    </button>
                    <span className="px-4 py-2 border-l border-r">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        outOfStock ||
                        (availableStock !== null && quantity >= availableStock)
                      }
                      className="px-3 py-2 text-gray-600 hover:text-purple-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      onClick={() =>
                        setQuantity(prev =>
                          availableStock !== null
                            ? Math.min(availableStock, prev + 1)
                            : prev + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <div className="flex flex-1 gap-2">
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => setIsModalOpen(true)}
                      className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-colors ${
                        outOfStock
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-primary-500 hover:bg-sec-hover-500 text-white'
                      }`}
                    >
                      <MdOutlineShoppingBag className="mr-2" />{' '}
                      {outOfStock ? 'Stock Out' : 'Order Now'}
                    </button>
                    {/* Modal */}
                    <OrderModal
                      isOpen={isModalOpen}
                      onClose={() => setIsModalOpen(false)}
                      product={product}
                      selectedVariant={selectedVariant}
                      quantity={quantity}
                    />

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        const productData = getProductData();
                        if (productData) {
                          addToCart(productData, quantity);
                        }
                      }}
                      className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-colors ${
                        outOfStock
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-primary-500 hover:bg-sec-hover-500 text-white'
                      }`}
                    >
                      <FaShoppingCart className="mr-2" /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>

              {/* Product Meta */}
              <div className="border-t border-gray-200 pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm text-text-4-500">
                  <div>
                    <span className="font-medium">SKU:</span> {product.sku}
                  </div>
                  <div>
                    <span className="font-medium">Category:</span>{' '}
                    {product.category}
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 flex flex-wrap gap-4">
                <div className="flex items-center text-sm text-text-4-500">
                  <FaTruck className="text-text-3-500 mr-2" /> Free shipping
                </div>
                <div className="flex items-center text-sm text-text-4-500">
                  <FaUndo className="text-text-3-500  mr-2" /> 30-day returns
                </div>
                <div className="flex items-center text-sm text-text-4-500">
                  <FaShieldAlt className="text-text-3-500  mr-2" /> 2-year
                  warranty
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
