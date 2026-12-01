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
import { toast } from 'react-toastify';
import OrderModal from '../../Components/Modal/OrderModal';
import { useCart } from '../../Context/CartContext';
import {
  PRODUCTS,
  handleImageError,
  resolveImageUrl,
} from '../../data/catalog';
import { fetchProductDetails } from '../../services/api';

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
    const findFallbackProduct = () =>
      PRODUCTS.find(
        item =>
          String(item.slug) === String(id) || String(item.id) === String(id)
      ) || null;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        setQuantity(1);
        const fetched = await fetchProductDetails(id);
        if (!active) return;

        const resolved = fetched || findFallbackProduct();
        if (!resolved) {
          setProduct(null);
          setError('Product not found.');
          return;
        }

        setProduct(resolved);
        const variants = Array.isArray(resolved.variants) ? resolved.variants : [];
        const defaultVariant =
          variants.find(v => Number(v.stock_quantity) > 0) || variants[0] || null;
        setSelectedVariant(defaultVariant);
        setActiveImage(defaultVariant?.image || resolved.image || '');
      } catch (err) {
        console.error('Error fetching product, checking local catalog:', err);
        if (!active) return;
        const localProduct = findFallbackProduct();
        if (localProduct) {
          setProduct(localProduct);
          setSelectedVariant(null);
          setActiveImage(localProduct.image || '');
          setError(null);
        } else {
          setError('Failed to fetch product. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      active = false;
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
        i <= Math.round(rating || 5) ? (
          <FaStar key={i} className="text-yellow-400" />
        ) : (
          <FaRegStar key={i} className="text-yellow-400" />
        )
      );
    }
    return stars;
  };

  if (loading) return <p className="text-center mt-20">Loading...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;
  if (!product) return <p className="text-center mt-20">Product not found.</p>;

  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const activePrice = selectedVariant
    ? Number(selectedVariant.price)
    : Number(product.sale_price ?? product.price ?? 0);
  const originalPrice = selectedVariant
    ? Number(product.price) > Number(selectedVariant.price)
      ? Number(product.price)
      : null
    : product.sale_price && Number(product.price) > Number(product.sale_price)
      ? Number(product.price)
      : null;

  const availableStock = selectedVariant
    ? Number(selectedVariant.stock_quantity ?? 0)
    : product.stock_quantity !== null && product.stock_quantity !== undefined
      ? Number(product.stock_quantity)
      : null;

  const isOutOfStock =
    product.in_stock === false ||
    (availableStock !== null && availableStock <= 0);

  const discount =
    originalPrice && originalPrice > activePrice
      ? Math.round(((originalPrice - activePrice) / originalPrice) * 100)
      : product.discount_percent || 0;

  const getCartPayload = () => ({
    id: product.id,
    slug: product.slug,
    title: product.title,
    name: product.name || product.title,
    image: selectedVariant?.image || product.image,
    price: originalPrice || activePrice,
    sale_price: activePrice,
    brand: product.brand || product.category || 'Natural Product',
    category: product.category,
    product_type: product.product_type,
    variant_id: selectedVariant?.id ?? null,
    variant_name: selectedVariant?.name ?? null,
    variant_options: selectedVariant?.options ?? null,
    stock_quantity: availableStock,
  });

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.warning('Selected option is out of stock.');
      return;
    }
    if (hasVariants && !selectedVariant) {
      toast.warning('Please select a variant first.');
      return;
    }
    addToCart(getCartPayload(), quantity);
  };

  const handleOpenOrderModal = () => {
    if (isOutOfStock) {
      toast.warning('Selected option is out of stock.');
      return;
    }
    if (hasVariants && !selectedVariant) {
      toast.warning('Please select a variant first.');
      return;
    }
    setIsModalOpen(true);
  };

  const getFeatures = () => {
    if (Array.isArray(product.keyFeatures) && product.keyFeatures.length > 0) {
      return product.keyFeatures;
    }
    if (product.short_description) {
      const cleanDescription = product.short_description.replace(/<[^>]*>/g, '');
      const parts = cleanDescription
        .split('.')
        .map(s => s.trim())
        .filter(Boolean);
      if (parts.length > 0) return parts;
    }
    return [
      'High quality material',
      'Premium design',
      'Durable construction',
    ];
  };

  const features = getFeatures();
  const maxQty = availableStock && availableStock > 0 ? availableStock : 99;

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
            {product.category && (
              <li className="flex items-center">
                <span className="text-gray-400 mx-2">/</span>
                <span className="text-gray-500">{product.category}</span>
              </li>
            )}
            <li className="flex items-center">
              <span className="text-gray-400 mx-2">/</span>
              <span className="text-gray-700 font-medium">{product.title}</span>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
            {/* Product Image & Gallery */}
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
                {product.badge && (
                  <div className="absolute top-4 right-4 bg-sec-500 text-white text-xs font-semibold px-3 py-1 rounded-md">
                    {product.badge}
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
                      className={`w-16 h-16 rounded-md overflow-hidden border-2 flex-shrink-0 transition-all ${
                        (activeImage || product.image) === imgUrl
                          ? 'border-sec-500 ring-2 ring-green-200'
                          : 'border-gray-200 opacity-80 hover:opacity-100'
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
            <div className="py-2">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {product.brand && (
                  <span className="text-xs font-semibold uppercase tracking-wide bg-green-100 text-sec-500 px-2.5 py-0.5 rounded">
                    {product.brand}
                  </span>
                )}
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded ${
                    isOutOfStock
                      ? 'bg-red-100 text-red-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : availableStock !== null
                      ? `In Stock (${availableStock})`
                      : 'In Stock'}
                </span>
              </div>

              <h1 className="text-3xl font-bold text-text-2-500 mb-2">
                {product.title}
              </h1>

              {/* Rating */}
              <div className="flex items-center mb-4">
                <div className="flex mr-2">{renderRating(product.rating)}</div>
                {product.reviews > 0 && (
                  <span className="text-text-4-500">
                    ({product.reviews} reviews)
                  </span>
                )}
              </div>

              {/* Price */}
              <div className="mb-5">
                {originalPrice && originalPrice > activePrice ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-3xl font-bold text-sec-500">
                      ৳ {activePrice}
                    </span>
                    <span className="text-xl text-text-4-500 line-through">
                      ৳ {originalPrice}
                    </span>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-md text-sm font-medium">
                      Save ৳ {(originalPrice - activePrice).toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-sec-500">
                    ৳ {activePrice}
                  </span>
                )}
              </div>

              {/* Variants */}
              {hasVariants && (
                <div className="mb-6">
                  <h3 className="font-semibold text-text-2-500 mb-2">
                    Select Variant:
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map(variant => {
                      const vStock = Number(variant.stock_quantity ?? 0);
                      const isSelected = selectedVariant?.id === variant.id;
                      const out = vStock <= 0;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          disabled={out}
                          onClick={() => {
                            setSelectedVariant(variant);
                            setQuantity(1);
                            if (variant.image) setActiveImage(variant.image);
                          }}
                          className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-all ${
                            isSelected
                              ? 'border-sec-500 bg-green-50 text-sec-500 ring-2 ring-green-200'
                              : out
                                ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-sec-500'
                          }`}
                        >
                          <span>{variant.name}</span>
                          <span className="ml-1.5 text-xs opacity-75">
                            (৳{variant.price})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Description */}
              <p className="text-text-4-500 mb-6 leading-relaxed">
                {product.long_description}
              </p>

              {/* Specifications */}
              {Array.isArray(product.specifications) &&
                product.specifications.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-text-2-500 mb-2">
                      Specifications:
                    </h3>
                    <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 text-sm">
                      {product.specifications.map((spec, idx) => (
                        <div
                          key={`${spec.key}-${idx}`}
                          className="grid grid-cols-3 px-3 py-2 bg-gray-50/50"
                        >
                          <span className="font-medium text-gray-700 capitalize">
                            {spec.key}
                          </span>
                          <span className="col-span-2 text-gray-600">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Features */}
              {features.length > 0 && (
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
              )}

              {/* Quantity + Buttons */}
              <div className="mb-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center border rounded-md w-fit">
                    <button
                      type="button"
                      className="px-3 py-2 text-gray-600 hover:text-sec-500"
                      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    >
                      -
                    </button>
                    <span className="px-4 py-2 border-l border-r">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="px-3 py-2 text-gray-600 hover:text-sec-500"
                      onClick={() =>
                        setQuantity(prev => Math.min(maxQty, prev + 1))
                      }
                    >
                      +
                    </button>
                  </div>

                  <div className="flex flex-1 gap-2">
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={handleOpenOrderModal}
                      className="flex-1 bg-primary-500 hover:bg-sec-hover-500 disabled:opacity-50 text-white py-2.5 px-4 rounded-lg flex items-center justify-center transition-colors font-medium"
                    >
                      <MdOutlineShoppingBag className="mr-2" /> Order Now
                    </button>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={handleAddToCart}
                      className="flex-1 bg-sec-500 hover:bg-sec-hover-500 disabled:opacity-50 text-white py-2.5 px-4 rounded-lg flex items-center justify-center transition-colors font-medium"
                    >
                      <FaShoppingCart className="mr-2" /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>

              <OrderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                product={product}
                selectedVariant={selectedVariant}
                quantity={quantity}
              />

              {/* Product Meta */}
              <div className="border-t border-gray-200 pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm text-text-4-500">
                  <div>
                    <span className="font-medium">SKU:</span>{' '}
                    {selectedVariant?.sku || product.sku || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Category:</span>{' '}
                    {product.category || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 flex flex-wrap gap-4">
                <div className="flex items-center text-sm text-text-4-500">
                  <FaTruck className="text-text-3-500 mr-2" />{' '}
                  {product.free_shipping ? 'Free shipping' : 'Fast delivery'}
                </div>
                <div className="flex items-center text-sm text-text-4-500">
                  <FaUndo className="text-text-3-500 mr-2" /> Easy returns
                </div>
                <div className="flex items-center text-sm text-text-4-500">
                  <FaShieldAlt className="text-text-3-500 mr-2" /> Authentic
                  products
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
