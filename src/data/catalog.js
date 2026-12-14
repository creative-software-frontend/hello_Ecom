const DEFAULT_API_BASE_URL = 'https://app.hellobdbazar.com';
const DEFAULT_SITE_CONFIG_API_URL = 'https://app.nextgenitsolutionbd.com';

/** Return normalized API base URL from env or default live backend URL. */
export const getApiBaseUrl = () =>
  (import.meta.env.VITE_API_URL || DEFAULT_API_BASE_URL)
    .trim()
    .replace(/\/+$/, '');

/** Return normalized site config API base URL for footer/header/contact data. */
export const getSiteConfigApiBaseUrl = () =>
  (import.meta.env.VITE_SITE_CONFIG_API_URL || DEFAULT_SITE_CONFIG_API_URL)
    .trim()
    .replace(/\/+$/, '');

/** Strip HTML tags into plain readable text for previews. */
export const stripHtml = value =>
  String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Normalize product fields returned by /api/v1/products endpoints. */
export const normalizeProduct = item => {
  if (!item || typeof item !== 'object') return null;
  const title = item.title || item.name || 'hello bd bazar Product';

  const rawPrice = Number(item.price ?? 0);
  const rawCompare =
    item.compare_price !== null && item.compare_price !== undefined
      ? Number(item.compare_price)
      : null;
  const rawSale =
    item.sale_price !== null && item.sale_price !== undefined
      ? Number(item.sale_price)
      : item.discountPrice !== null && item.discountPrice !== undefined
        ? Number(item.discountPrice)
        : null;

  let originalPrice = rawPrice;
  let salePrice = rawSale;

  if (rawCompare !== null && rawCompare > rawPrice && rawPrice > 0) {
    originalPrice = rawCompare;
    salePrice = rawPrice;
  } else if (rawSale !== null && rawSale >= rawPrice) {
    salePrice = null;
  }

  const effectivePrice = salePrice ?? originalPrice;
  const discountPercent =
    item.discount_percent !== undefined && item.discount_percent !== null
      ? Number(item.discount_percent)
      : salePrice && originalPrice > salePrice
        ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
        : 0;

  const variants = Array.isArray(item.variants)
    ? item.variants.map(v => ({
        ...v,
        price: Number(v.price ?? effectivePrice),
        stock_quantity: Number(v.stock_quantity ?? 0),
      }))
    : [];

  return {
    ...item,
    title,
    name: item.name || title,
    slug: item.slug || String(item.id),
    price: originalPrice,
    sale_price: salePrice,
    effective_price: effectivePrice,
    compare_price: rawCompare,
    discount_percent: discountPercent,
    sku: item.sku ?? item.SKU ?? '',
    category: item.category ?? item.Category ?? '',
    subcategory: item.subcategory ?? null,
    brand: item.brand ?? '',
    badge: item.badge ?? null,
    section: item.section ?? null,
    short_description: item.short_description ?? item.description ?? '',
    long_description:
      item.description ?? item.long_description ?? item.short_description ?? '',
    gallery: Array.isArray(item.gallery) ? item.gallery : [],
    specifications: Array.isArray(item.specifications)
      ? item.specifications
      : [],
    variants,
    product_type:
      item.product_type || (variants.length > 0 ? 'variant' : 'single'),
    stock_quantity:
      item.stock_quantity !== undefined && item.stock_quantity !== null
        ? Number(item.stock_quantity)
        : null,
    in_stock: item.in_stock !== undefined ? Boolean(item.in_stock) : true,
    is_featured: Boolean(item.is_featured),
    free_shipping: Boolean(item.free_shipping),
    rating: Number(item.rating ?? 4.8),
    reviews: Number(item.reviews ?? 0),
    keyFeatures: Array.isArray(item.keyFeatures) ? item.keyFeatures : null,
  };
};

/** Return true when a product variant has no remaining stock. */
export const isVariantOutOfStock = variant => {
  if (!variant) return true;
  if (variant.in_stock === false) return true;
  if (variant.stock_quantity !== undefined && variant.stock_quantity !== null) {
    return Number(variant.stock_quantity) <= 0;
  }
  return false;
};

/** Return available stock count for a product or variant, or null when unknown. */
export const getAvailableStock = (product, variant = null) => {
  if (variant) {
    if (variant.in_stock === false) return 0;
    if (variant.stock_quantity !== undefined && variant.stock_quantity !== null) {
      return Math.max(0, Number(variant.stock_quantity) || 0);
    }
    return null;
  }
  if (!product) return 0;
  if (product.in_stock === false) return 0;
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.reduce(
      (sum, v) => sum + Math.max(0, Number(v?.stock_quantity ?? 0) || 0),
      0
    );
  }
  if (product.stock_quantity !== undefined && product.stock_quantity !== null) {
    return Math.max(0, Number(product.stock_quantity) || 0);
  }
  return null;
};

/** Return true when a product (or selected variant) is out of stock. */
export const isProductOutOfStock = (product, variant = null) => {
  if (!product) return true;
  if (variant) return isVariantOutOfStock(variant);
  if (product.in_stock === false) return true;
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.every(isVariantOutOfStock);
  }
  if (product.stock_quantity !== undefined && product.stock_quantity !== null) {
    return Number(product.stock_quantity) <= 0;
  }
  return false;
};

/** Resolve full URLs directly or prepend API base path for relative asset names. */
export const resolveImageUrl = (
  image,
  folder = 'product',
  baseUrl = getApiBaseUrl()
) => {
  if (!image) return '/placeholder.svg';
  if (
    /^(https?:)?\/\//i.test(image) ||
    image.startsWith('/') ||
    image.startsWith('data:')
  ) {
    return image;
  }
  const base = String(baseUrl || '').trim().replace(/\/+$/, '');
  const prefix = folder ? `${folder}/` : '';
  return base ? `${base}/${prefix}${image}` : `/${prefix}${image}`;
};

/** Fallback handler when a remote product/category image fails to load. */
export const handleImageError = e => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  img.src = '/placeholder.svg';
};
