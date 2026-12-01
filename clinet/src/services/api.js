import axios from 'axios';
import {
  CATEGORIES,
  PRODUCTS,
  getApiBaseUrl,
  normalizeProduct,
} from '../data/catalog';

const createClient = () => {
  const baseURL = getApiBaseUrl();
  return axios.create({
    baseURL: baseURL || undefined,
    timeout: 45000,
    headers: {
      Accept: 'application/json',
    },
  });
};

// Deduplicate concurrent identical GET requests (e.g. Home sections all loading /api/v1/products)
const inFlightRequests = new Map();
const responseCache = new Map();
const CACHE_TTL_MS = 30000;

const cachedGet = async (key, fetcher) => {
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }
  const promise = (async () => {
    try {
      const data = await fetcher();
      responseCache.set(key, { data, ts: Date.now() });
      return data;
    } finally {
      inFlightRequests.delete(key);
    }
  })();
  inFlightRequests.set(key, promise);
  return promise;
};

export const BD_DISTRICTS = [
  'Dhaka',
  'Gazipur',
  'Savar',
  'Narayanganj',
  'Chattogram',
  'Khulna',
  'Rajshahi',
  'Sylhet',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Cumilla',
  'Bogura',
  'Jessore',
  'Coxs Bazar',
];

/** Build categories dynamically from product list when /product-categories is unavailable. */
export const deriveCategoriesFromProducts = products => {
  const map = new Map();
  products.forEach(p => {
    const catName = typeof p.category === 'string' ? p.category.trim() : '';
    if (!catName) return;
    const key = catName.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: key,
        name: catName,
        slug: catName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        image: p.image,
        products_count: 1,
        products: 1,
        children: [],
      });
    } else {
      const existing = map.get(key);
      existing.products_count += 1;
      existing.products += 1;
    }
  });
  return Array.from(map.values());
};

/** Fetch paginated products with optional filters/sorting from GET /api/v1/products. */
export const fetchProducts = async (params = {}) => {
  const base = getApiBaseUrl();
  if (!base) {
    let list = [...PRODUCTS];
    if (params.search) {
      const q = String(params.search).trim().toLowerCase();
      list = list.filter(
        p =>
          p.title?.toLowerCase().includes(q) ||
          p.long_description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }
    if (params.category) {
      const cat = String(params.category).trim().toLowerCase();
      list = list.filter(p => p.category?.toLowerCase() === cat);
    }
    if (params.sort === 'price_asc') {
      list.sort(
        (a, b) =>
          Number(a.sale_price ?? a.price) - Number(b.sale_price ?? b.price)
      );
    } else if (params.sort === 'price_desc') {
      list.sort(
        (a, b) =>
          Number(b.sale_price ?? b.price) - Number(a.sale_price ?? a.price)
      );
    } else if (params.sort === 'name') {
      list.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    }
    const perPage = Number(params.per_page) || list.length || 12;
    const total = list.length;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const currentPage = Math.min(Math.max(1, Number(params.page) || 1), lastPage);
    const start = (currentPage - 1) * perPage;
    return {
      items: list.slice(start, start + perPage),
      meta: { current_page: currentPage, last_page: lastPage, total },
    };
  }
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );
  const cacheKey = `products:${JSON.stringify(cleanParams)}`;
  return cachedGet(cacheKey, async () => {
    const client = createClient();
    const response = await client.get('/api/v1/products', {
      params: cleanParams,
    });
    const rawList = response?.data?.data ?? [];
    const meta = response?.data?.meta ?? {
      current_page: Number(response?.data?.current_page) || 1,
      last_page: Number(response?.data?.last_page) || 1,
      total: rawList.length,
    };
    return {
      items: Array.isArray(rawList)
        ? rawList.map(normalizeProduct).filter(Boolean)
        : [],
      meta,
      links: response?.data?.links ?? null,
    };
  });
};

/** Fetch single product details by slug or numeric ID from GET /api/v1/products/:slug. */
export const fetchProductDetails = async slugOrId => {
  const base = getApiBaseUrl();
  const findLocal = () =>
    PRODUCTS.find(
      item =>
        String(item.slug) === String(slugOrId) ||
        String(item.id) === String(slugOrId)
    ) || null;

  if (!base) return findLocal();

  const client = createClient();
  try {
    const response = await client.get(
      `/api/v1/products/${encodeURIComponent(slugOrId)}`
    );
    const data = response?.data?.data;
    if (data) return normalizeProduct(data);
  } catch (err) {
    // Live API binds /api/v1/products/{slug}; if numeric ID 404s, resolve its slug from the list.
    if (err?.response?.status === 404 && /^\d+$/.test(String(slugOrId))) {
      try {
        const listRes = await fetchProducts({ page: 1 });
        const matched = listRes.items.find(
          item => String(item.id) === String(slugOrId)
        );
        if (matched?.slug && String(matched.slug) !== String(slugOrId)) {
          const detailRes = await client.get(
            `/api/v1/products/${encodeURIComponent(matched.slug)}`
          );
          if (detailRes?.data?.data) {
            return normalizeProduct(detailRes.data.data);
          }
          return matched;
        }
      } catch {
        // Fall through
      }
    }
    throw err;
  }

  return findLocal();
};

/** Fetch product categories from GET /api/v1/product-categories?with_counts=1 with live/local fallbacks. */
export const fetchProductCategories = async () => {
  const base = getApiBaseUrl();
  if (!base) return CATEGORIES;

  return cachedGet('product-categories', async () => {
    const client = createClient();
    try {
      const res = await client.get('/api/v1/product-categories', {
        params: { with_counts: 1 },
      });
      const list = res?.data?.data;
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
    } catch {
      // /api/v1/product-categories may return 404 on some deployments; derive from live products
    }

    try {
      const { items } = await fetchProducts({ page: 1 });
      const derived = deriveCategoriesFromProducts(items);
      if (derived.length > 0) return derived;
    } catch {
      // Fallback below
    }

    return CATEGORIES;
  });
};

/** Fetch products belonging to a category slug (uses /product-categories/:slug/products then /products?category=). */
export const fetchCategoryProducts = async (category, params = {}) => {
  const base = getApiBaseUrl();
  if (!base) {
    const catName = String(category?.name || category || '')
      .trim()
      .toLowerCase();
    const words = catName.split(/\s+/).filter(w => w.length > 2);
    let filtered = PRODUCTS.filter(
      p => p.category?.toLowerCase() === catName
    );
    if (filtered.length === 0 && words.length > 0) {
      filtered = PRODUCTS.filter(p => {
        const pc = String(p.category || '').toLowerCase();
        return words.some(w => pc.includes(w));
      });
    }
    const perPage = Number(params.per_page) || filtered.length || 12;
    const total = filtered.length;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const currentPage = Math.min(Math.max(1, Number(params.page) || 1), lastPage);
    const start = (currentPage - 1) * perPage;
    return {
      items: filtered.slice(start, start + perPage),
      meta: { current_page: currentPage, last_page: lastPage, total },
    };
  }

  const client = createClient();
  const slug = category?.slug || category;
  try {
    const res = await client.get(
      `/api/v1/product-categories/${encodeURIComponent(slug)}/products`,
      { params }
    );
    const list = res?.data?.data;
    if (Array.isArray(list)) {
      return {
        items: list.map(normalizeProduct).filter(Boolean),
        meta: res?.data?.meta ?? {
          current_page: 1,
          last_page: 1,
          total: list.length,
        },
      };
    }
  } catch {
    // Fall back to /api/v1/products?category=name
  }

  return fetchProducts({
    ...params,
    category: category?.name || category,
  });
};

/** Fetch banners from GET /api/v1/banners. */
export const fetchBanners = async () => {
  const base = getApiBaseUrl();
  if (!base) return [];
  return cachedGet('banners', async () => {
    const client = createClient();
    const res = await client.get('/api/v1/banners');
    return Array.isArray(res?.data?.data) ? res.data.data : [];
  });
};

/** Fetch logo settings from GET /api/v1/logos. */
export const fetchLogos = async () => {
  const base = getApiBaseUrl();
  if (!base) return [];
  const client = createClient();
  const res = await client.get('/api/v1/logos');
  return Array.isArray(res?.data?.data) ? res.data.data : [];
};

/** Fetch store settings from GET /api/v1/store-settings. */
export const fetchStoreSettings = async () => {
  const base = getApiBaseUrl();
  if (!base) return null;
  const client = createClient();
  const res = await client.get('/api/v1/store-settings');
  return res?.data?.data ?? null;
};

/** Fetch contact info from GET /api/v1/contact-info. */
export const fetchContactInfo = async () => {
  const base = getApiBaseUrl();
  if (!base) return null;
  const client = createClient();
  const res = await client.get('/api/v1/contact-info');
  return res?.data?.data ?? null;
};

/** Fetch social links from GET /api/v1/social-links. */
export const fetchSocialLinks = async () => {
  const base = getApiBaseUrl();
  if (!base) return null;
  const client = createClient();
  const res = await client.get('/api/v1/social-links');
  return res?.data?.data ?? null;
};

/** Fetch marketing settings from GET /api/v1/marketing-settings. */
export const fetchMarketingSettings = async () => {
  const base = getApiBaseUrl();
  if (!base) return null;
  const client = createClient();
  const res = await client.get('/api/v1/marketing-settings');
  return res?.data?.data ?? null;
};

/** Fetch delivery fee from GET /api/v1/delivery-fee?district=...&subtotal=... */
export const fetchDeliveryFee = async (district, subtotal = 0) => {
  const base = getApiBaseUrl();
  const fallbackFee =
    String(district || '').trim().toLowerCase() === 'dhaka' ? 80 : 130;
  if (!base) {
    return {
      zone: fallbackFee === 80 ? 'Inside Dhaka' : 'Outside Dhaka',
      fee: fallbackFee,
      base_fee: fallbackFee,
      free_delivery: false,
    };
  }
  const client = createClient();
  const res = await client.get('/api/v1/delivery-fee', {
    params: { district, subtotal },
  });
  return (
    res?.data?.data ?? {
      zone: district,
      fee: fallbackFee,
      base_fee: fallbackFee,
      free_delivery: false,
    }
  );
};

/** Validate a coupon code via POST /api/v1/coupons/validate. */
export const validateCoupon = async (code, subtotal) => {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('API URL not configured.');
  }
  const client = createClient();
  const res = await client.post('/api/v1/coupons/validate', {
    code,
    subtotal,
  });
  return res?.data;
};

/** Create an order via POST /api/v1/orders. */
export const createOrder = async payload => {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('API URL not configured.');
  }
  const client = createClient();
  const res = await client.post('/api/v1/orders', payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res?.data;
};

/** Track an order via GET /api/v1/orders/track?order_number=...&phone=... */
export const trackOrder = async (orderNumber, phone) => {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('API URL not configured.');
  }
  const client = createClient();
  const res = await client.get('/api/v1/orders/track', {
    params: {
      order_number: orderNumber,
      phone,
    },
  });
  return res?.data;
};

/** Submit contact message via POST /api/v1/contact. */
export const submitContact = async ({ name, email, phone, message }) => {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('API URL not configured.');
  }
  const client = createClient();
  const formData = new FormData();
  formData.append('name', name);
  if (email) formData.append('email', email);
  if (phone) formData.append('phone', phone);
  formData.append('message', message);

  const res = await client.post('/api/v1/contact', formData);
  return res?.data;
};
