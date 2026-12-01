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

/** Fetch paginated products from GET /api/v1/products. */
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
    const perPage = Number(params.per_page) || list.length || 8;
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
        // Fall back to local
      }
    }
    throw err;
  }

  return findLocal();
};

/** Fetch product categories from GET /api/v1/product-categories?with_counts=1. */
export const fetchProductCategories = async () => {
  const base = getApiBaseUrl();
  if (!base) return CATEGORIES;

  return cachedGet('product-categories', async () => {
    const client = createClient();
    const res = await client.get('/api/v1/product-categories', {
      params: { with_counts: 1 },
    });
    const list = res?.data?.data;
    return Array.isArray(list) && list.length > 0 ? list : CATEGORIES;
  });
};

/** Fetch category details from GET /api/v1/product-categories/:slug. */
export const fetchCategoryDetails = async slug => {
  const base = getApiBaseUrl();
  if (!base) return null;
  const client = createClient();
  const res = await client.get(
    `/api/v1/product-categories/${encodeURIComponent(slug)}`,
    { params: { with_counts: 1 } }
  );
  return res?.data?.data ?? null;
};

/** Fetch category products from GET /api/v1/product-categories/:slug/products. */
export const fetchCategoryProducts = async (slug, params = {}) => {
  const base = getApiBaseUrl();
  if (!base) return { items: PRODUCTS, meta: { current_page: 1, last_page: 1 } };
  const client = createClient();
  const res = await client.get(
    `/api/v1/product-categories/${encodeURIComponent(slug)}/products`,
    { params }
  );
  const list = res?.data?.data ?? [];
  return {
    items: Array.isArray(list)
      ? list.map(normalizeProduct).filter(Boolean)
      : [],
    meta: res?.data?.meta ?? { current_page: 1, last_page: 1 },
  };
};

/** Fetch banners from GET /api/v1/banners. */
export const fetchBanners = async () => {
  const base = getApiBaseUrl();
  if (!base) return [];
  const client = createClient();
  const res = await client.get('/api/v1/banners');
  return Array.isArray(res?.data?.data) ? res.data.data : [];
};

/** Fetch logos from GET /api/v1/logos. */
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
  const isInside = String(district || '').trim().toLowerCase() === 'dhaka';
  const fallbackFee = isInside ? 60 : 120;
  if (!base) {
    return {
      zone: isInside ? 'Inside Dhaka' : 'Outside Dhaka',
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

/** Validate coupon code via POST /api/v1/coupons/validate. */
export const validateCoupon = async (code, subtotal) => {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API URL not configured.');
  const client = createClient();
  const res = await client.post('/api/v1/coupons/validate', {
    code,
    subtotal,
  });
  return res?.data;
};

/** Create order via POST /api/v1/orders. */
export const createOrder = async payload => {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API URL not configured.');
  const client = createClient();
  const res = await client.post('/api/v1/orders', payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res?.data;
};

/** Track order via GET /api/v1/orders/track?order_number=...&phone=... */
export const trackOrder = async (orderNumber, phone) => {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API URL not configured.');
  const client = createClient();
  const res = await client.get('/api/v1/orders/track', {
    params: { order_number: orderNumber, phone },
  });
  return res?.data;
};

/** Submit contact form via POST /api/v1/contact. */
export const submitContact = async ({ name, email, phone, message }) => {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API URL not configured.');
  const client = createClient();
  const formData = new FormData();
  formData.append('name', name);
  if (email) formData.append('email', email);
  if (phone) formData.append('phone', phone);
  formData.append('message', message);
  const res = await client.post('/api/v1/contact', formData);
  return res?.data;
};
