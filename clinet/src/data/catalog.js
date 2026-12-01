const RAW_CATEGORIES = [
  {
    id: 1,
    name: 'Organic Foods',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    products: 156,
  },
  {
    id: 2,
    name: 'Natural Skincare',
    image:
      'https://amoliskincare.com/wp-content/uploads/2024/04/Amoli-Skincare-Natural-Skincare-Solutions.jpg',
    products: 98,
  },
  {
    id: 3,
    name: 'Herbal Supplements',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=60',
    products: 124,
  },
  {
    id: 4,
    name: 'Essential Oils',
    image:
      'https://media.post.rvohealth.io/wp-content/uploads/sites/3/2024/10/Essential-oils-GettyImages-2173783517-Header-1024x575.jpg',
    products: 87,
  },
  {
    id: 5,
    name: 'Natural Hair Care',
    image:
      'https://thumbs.dreamstime.com/b/flat-lay-composition-natural-ingredients-hair-care-marble-background-151357586.jpg',
    products: 73,
  },
  {
    id: 6,
    name: 'Ayurvedic Products',
    image:
      'https://i0.wp.com/punarjith.com/wp-content/uploads/2024/07/punarjith-png.webp?resize=977%2C668&ssl=1',
    products: 112,
  },
  {
    id: 7,
    name: 'Eco-friendly Home',
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcStFD_7Rq-kBw3pGxVM6PMPcAGtjRZVmtDgqw&s',
    products: 135,
  },
  {
    id: 8,
    name: 'Natural Baby Care',
    image:
      'https://www.thenaturalwash.com/cdn/shop/articles/Blog_baby_care.jpg?v=1637382259&width=1100',
    products: 67,
  },
];

const RAW_PRODUCTS = [
  {
    id: 1,
    name: 'Pure Raw Honey',
    description:
      '100% natural raw honey collected from wild forests, unpasteurized and full of natural enzymes',
    price: 15.99,
    discountPrice: 12.99,
    discount: 19,
    image:
      'https://hoosierbeeman.com/wp-content/uploads/2019/09/hoosier-bee-man-pint.jpg',
    rating: 4.8,
    reviews: 142,
    isNew: true,
    Category: 'Natural Foods',
    'Key Features': [
      '100% Raw & Unprocessed',
      'Rich in Enzymes',
      'Wild Forest Collection',
    ],
    SKU: 'HNY-001',
  },
  {
    id: 2,
    name: 'Extra Virgin Olive Oil',
    description:
      'Cold-pressed extra virgin olive oil from first pressing, perfect for salads and cooking',
    price: 28.99,
    discountPrice: 22.99,
    discount: 21,
    image:
      'https://images.unsplash.com/photo-1506354666786-959d6d497f1a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8b2xpdmUlMjBvaWx8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.7,
    reviews: 89,
    isNew: false,
    Category: 'Oils',
    'Key Features': ['Cold-Pressed', 'First Pressing', 'Rich Flavor'],
    SKU: 'EVOO-002',
  },
  {
    id: 3,
    name: 'Organic Coconut Oil',
    description:
      'Cold-pressed virgin coconut oil, perfect for cooking and skincare',
    price: 18.99,
    discountPrice: 14.99,
    discount: 21,
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8Y29jb251dCUyMG9pbHxlbnwwfHwwfHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.6,
    reviews: 156,
    isNew: true,
    Category: 'Oils',
    'Key Features': ['Cold-Pressed', 'Virgin Quality', 'Multi-purpose'],
    SKU: 'OCO-003',
  },
  {
    id: 4,
    name: 'Pure Maple Syrup',
    description:
      '100% pure maple syrup from organic maple trees, no additives or preservatives',
    price: 24.99,
    discountPrice: 19.99,
    discount: 20,
    image:
      'https://images.unsplash.com/photo-1471696035578-3d8c78d99684?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8bWFwbGUlMjBzeXJ1cHxlbnwwfHwwfHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.5,
    reviews: 203,
    isNew: false,
    Category: 'Sweeteners',
    'Key Features': ['100% Pure', 'No Additives', 'Organic Source'],
    SKU: 'PMS-004',
  },
  {
    id: 5,
    name: 'Organic Almond Oil',
    description: 'Pure almond oil for skin, hair care, and culinary uses',
    price: 22.99,
    discountPrice: 18.99,
    discount: 17,
    image:
      'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8YWxtb25kJTIwb2lsfGVufDB8fDB8fHww%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.4,
    reviews: 118,
    isNew: true,
    Category: 'Oils',
    'Key Features': ['Multi-purpose Use', 'Rich in Vitamin E', 'Cold-Pressed'],
    SKU: 'OAO-005',
  },
  {
    id: 6,
    name: 'Organic Avocado Oil',
    description: 'Premium avocado oil for cooking and salad dressings',
    price: 26.99,
    discountPrice: 21.99,
    discount: 19,
    image:
      'https://rukminim2.flixcart.com/image/704/844/xif0q/hair-oil/d/f/f/200-castor-oil-cold-press-100-natural-arand-tail-for-healthy-original-imahfeyhyyawrvzb.jpeg?q=90&crop=false',
    rating: 4.3,
    reviews: 94,
    isNew: false,
    Category: 'Oils',
    'Key Features': [
      'High Smoke Point',
      'Heart Healthy',
      'Rich in Monounsaturated Fats',
    ],
    SKU: 'OAVO-006',
  },
  {
    id: 7,
    name: 'Cold-Pressed Castor Oil',
    description: 'Pure castor oil for hair growth and skin care',
    price: 16.99,
    discountPrice: 12.99,
    discount: 24,
    image:
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=500&q=60',
    rating: 4.2,
    reviews: 267,
    isNew: true,
    Category: 'Oils',
    'Key Features': [
      'Promotes Hair Growth',
      'Skin Moisturizing',
      'Cold-Pressed',
    ],
    SKU: 'CPCO-007',
  },
  {
    id: 8,
    name: 'Organic Flaxseed Oil',
    description: 'Rich in omega-3, good for heart and brain health',
    price: 19.99,
    discountPrice: 15.99,
    discount: 20,
    image:
      'https://static-01.daraz.com.bd/p/6a481ad2f1330e3d4eade6c8a150ef5f.jpg',
    rating: 4.6,
    reviews: 178,
    isNew: false,
    Category: 'Oils',
    'Key Features': [
      'Rich in Omega-3',
      'Supports Heart Health',
      'Cold-Pressed',
    ],
    SKU: 'OFO-008',
  },
  {
    id: 9,
    name: 'Organic Date Syrup',
    description: 'Nutritious and sweet natural syrup made from dates',
    price: 17.99,
    discountPrice: 13.99,
    discount: 22,
    image:
      'https://jomara.com/wp-content/uploads/2021/02/Jomara-Date-Syrups.png',
    rating: 4.4,
    reviews: 132,
    isNew: true,
    Category: 'Sweeteners',
    'Key Features': [
      'Natural Sweetener',
      'Rich in Minerals',
      'Low Glycemic Index',
    ],
    SKU: 'ODS-009',
  },
  {
    id: 10,
    name: 'Pure Agave Nectar',
    description: 'Natural sweetener alternative with low glycemic index',
    price: 14.99,
    discountPrice: 11.99,
    discount: 20,
    image:
      'https://images.unsplash.com/photo-1471696035578-3d8c78d99684?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8YWdhdmUlMjBuZWN0YXJ8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.3,
    reviews: 87,
    isNew: false,
    Category: 'Sweeteners',
    'Key Features': ['Low Glycemic Index', 'Vegan Sweetener', 'Natural Source'],
    SKU: 'PAN-010',
  },
  {
    id: 11,
    name: 'Organic Ghee',
    description: 'Clarified butter, used in cooking and for health benefits',
    price: 23.99,
    discountPrice: 19.99,
    discount: 17,
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8Z2hlZXxlbnwwfHwwfHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.7,
    reviews: 204,
    isNew: true,
    Category: 'Dairy',
    'Key Features': ['Lactose Free', 'High Smoke Point', 'Rich in Vitamins'],
    SKU: 'OG-011',
  },
  {
    id: 12,
    name: 'Pure Beeswax',
    description: 'Natural beeswax used in skincare products and candles',
    price: 21.99,
    discountPrice: 17.99,
    discount: 18,
    image:
      'https://hives.nz/cdn/shop/products/T123.jpg?v=1674813378&width=1946',
    rating: 4.5,
    reviews: 156,
    isNew: false,
    Category: 'Natural Products',
    'Key Features': [
      'Natural Emollient',
      'Skin Protecting',
      'Sustainably Sourced',
    ],
    SKU: 'PBW-012',
  },
  {
    id: 13,
    name: 'Raw Apple Cider Vinegar',
    description: 'With mother, used in cooking and health remedies',
    price: 17.99,
    discountPrice: 14.99,
    discount: 17,
    image:
      'https://www.gagas.com.au/cdn/shop/files/Untitleddesign_1.png?v=1695174735',
    rating: 4.8,
    reviews: 342,
    isNew: true,
    Category: 'Natural Remedies',
    'Key Features': ['With Mother', 'Probiotic Rich', 'Digestive Health'],
    SKU: 'RACV-013',
  },
  {
    id: 14,
    name: 'Organic Turmeric Powder',
    description: 'Natural spice with anti-inflammatory benefits',
    price: 13.99,
    discountPrice: 10.99,
    discount: 21,
    image:
      'https://ueirorganic.com/cdn/shop/files/turmericpowder_e2ff52f3-af0e-43de-9319-85c5dede5abc.jpg?v=1693824200',
    rating: 4.6,
    reviews: 289,
    isNew: false,
    Category: 'Spices',
    'Key Features': [
      'Anti-inflammatory',
      'Antioxidant Rich',
      'Organic Certified',
    ],
    SKU: 'OTP-014',
  },
  {
    id: 15,
    name: 'Pure Aloe Vera Gel',
    description: 'Used for skin, hair, and healing purposes',
    price: 15.99,
    discountPrice: 12.99,
    discount: 19,
    image: 'https://i.ebayimg.com/images/g/Oj0AAOSwuYxj-vtj/s-l1200.jpg',
    rating: 4.7,
    reviews: 421,
    isNew: true,
    Category: 'Skincare',
    'Key Features': ['Soothing Properties', 'Hydrating', '100% Pure'],
    SKU: 'PAVG-015',
  },
  {
    id: 16,
    name: 'Organic Jojoba Oil',
    description:
      "Versatile oil similar to skin's natural sebum, perfect for skincare",
    price: 24.99,
    discountPrice: 19.99,
    discount: 20,
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8am9qb2JhJTIwb2lsfGVufDB8fDB8fHww%3D&auto=format&fit=crop&w=500&q=60',
    rating: 4.5,
    reviews: 198,
    isNew: false,
    Category: 'Oils',
    'Key Features': ['Skin Balancing', 'Non-Comedogenic', 'Moisturizing'],
    SKU: 'OJO-016',
  },
  {
    id: 17,
    name: 'Organic Argan Oil',
    description: 'Premium argan oil for hair and skin, rich in vitamin E',
    price: 29.99,
    discountPrice: 24.99,
    discount: 17,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkIARw2GyAoFwUaUX_ZkGhQtZAcz4XSaAcTQ&s',
    rating: 4.8,
    reviews: 234,
    isNew: true,
    Category: 'Oils',
    'Key Features': ['Rich in Vitamin E', 'Hair Repair', 'Skin Nourishing'],
    SKU: 'OAO-017',
  },
  {
    id: 18,
    name: 'Manuka Honey',
    description: 'Premium medicinal honey with unique antibacterial properties',
    price: 39.99,
    discountPrice: 34.99,
    discount: 13,
    image:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=500&q=60',
    rating: 4.9,
    reviews: 167,
    isNew: false,
    Category: 'Natural Foods',
    'Key Features': [
      'Medicinal Grade',
      'Antibacterial Properties',
      'UMF Certified',
    ],
    SKU: 'MH-018',
  },
  {
    id: 19,
    name: 'Organic Shea Butter',
    description: 'Raw shea butter for skin moisturizing and healing',
    price: 19.99,
    discountPrice: 15.99,
    discount: 20,
    image:
      'https://www.bomar.ie/cdn/shop/products/shea-butter_757a60ac-975b-429e-b265-bbe6d4570e66_1600x1067.jpg?v=1606127831',
    rating: 4.6,
    reviews: 276,
    isNew: true,
    Category: 'Skincare',
    'Key Features': ['Deep Moisturizing', 'Skin Healing', 'Unrefined'],
    SKU: 'OSB-019',
  },
  {
    id: 20,
    name: 'Organic Green Tea',
    description:
      'Antioxidant-rich organic loose leaf green tea for daily wellness and energy',
    price: 16.99,
    discountPrice: 13.99,
    discount: 18,
    image:
      'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=500&q=60',
    rating: 4.7,
    reviews: 192,
    isNew: false,
    Category: 'Natural Foods',
    'Key Features': [
      'Rich in Antioxidants',
      '100% Organic Leaves',
      'Boosts Metabolism',
    ],
    SKU: 'OGT-020',
  },
];

/** Return normalized API base URL or empty string when not configured. */
export const getApiBaseUrl = () =>
  (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

/** Normalize product fields across /api/v1 backend API and local JSON catalog shapes. */
export const normalizeProduct = item => {
  if (!item || typeof item !== 'object') return null;
  const title = item.title || item.name || 'Natural Product';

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

  // v1 API: `price` is current selling price (1550) and `compare_price` is higher original price (1600).
  // Local fallback: `price` is original price (15.99) and `discountPrice` is selling price (12.99).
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
      : item.discount !== undefined && item.discount !== null
        ? Number(item.discount)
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
      item.stock_quantity !== undefined ? Number(item.stock_quantity) : null,
    in_stock: item.in_stock !== undefined ? Boolean(item.in_stock) : true,
    is_featured: Boolean(item.is_featured),
    free_shipping: Boolean(item.free_shipping),
    rating: Number(item.rating ?? 4.8),
    reviews: Number(item.reviews ?? 0),
    keyFeatures: Array.isArray(item['Key Features'])
      ? item['Key Features']
      : Array.isArray(item.keyFeatures)
        ? item.keyFeatures
        : null,
  };
};

/** Resolve full URLs directly or prepend API base path for relative asset names. */
export const resolveImageUrl = (image, folder = 'product') => {
  if (!image) return '/placeholder.svg';
  if (
    /^(https?:)?\/\//i.test(image) ||
    image.startsWith('/') ||
    image.startsWith('data:')
  ) {
    return image;
  }
  const base = getApiBaseUrl();
  return base ? `${base}/${folder}/${image}` : `/${folder}/${image}`;
};

/** Fallback handler when a remote product/category image fails to load. */
export const handleImageError = e => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  img.src = '/placeholder.svg';
};

export const CATEGORIES = RAW_CATEGORIES;
export const PRODUCTS = RAW_PRODUCTS.map(normalizeProduct);
