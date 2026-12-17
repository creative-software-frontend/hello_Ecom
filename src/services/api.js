import axios from 'axios';
import {
  getApiBaseUrl,
  getSiteConfigApiBaseUrl,
  normalizeProduct,
} from '../data/catalog';

const clientsByBase = new Map();

const createClient = (baseURL = getApiBaseUrl()) => {
  if (!clientsByBase.has(baseURL)) {
    clientsByBase.set(
      baseURL,
      axios.create({
        baseURL,
        timeout: 45000,
        headers: {
          Accept: 'application/json',
        },
      })
    );
  }
  return clientsByBase.get(baseURL);
};

const inFlightRequests = new Map();
const responseCache = new Map();
const CACHE_TTL_MS = 120000;
const STALE_TTL_MS = 1800000;
const getStoragePrefix = () => `hb_api_cache_v3:${getApiBaseUrl()}:`;
export const STOCK_UPDATED_EVENT = 'hb:stock-updated';

// Clean up legacy unscoped caches from earlier builds so switched API hosts never linger.
try {
  const staleKeys = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (
      k &&
      (k.startsWith('hb_api_cache_v1:') || k.startsWith('hb_api_cache_v2:'))
    ) {
      staleKeys.push(k);
    }
  }
  staleKeys.forEach(k => window.localStorage.removeItem(k));
} catch {
  // Ignore storage access errors.
}

const PRODUCT_CACHE_PREFIXES = [
  'products:',
  'product-details:',
  'product-categories',
];

/** Clear cached product listings and details so updated stock is fetched fresh. */
export const invalidateProductCache = () => {
  for (const key of Array.from(responseCache.keys())) {
    if (PRODUCT_CACHE_PREFIXES.some(prefix => key.startsWith(prefix))) {
      responseCache.delete(key);
    }
  }
  try {
    const prefix = getStoragePrefix();
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const storageKey = window.localStorage.key(i);
      if (!storageKey || !storageKey.startsWith(prefix)) continue;
      const cacheKey = storageKey.slice(prefix.length);
      if (PRODUCT_CACHE_PREFIXES.some(p => cacheKey.startsWith(p))) {
        toRemove.push(storageKey);
      }
    }
    toRemove.forEach(k => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage access errors.
  }
};

/** Invalidate product caches and notify mounted views to refresh stock. */
export const notifyStockUpdated = (items = []) => {
  invalidateProductCache();
  try {
    window.dispatchEvent(
      new CustomEvent(STOCK_UPDATED_EVENT, { detail: { items } })
    );
  } catch {
    // Ignore CustomEvent errors in restricted environments.
  }
};

export const getCachedApiData = key => {
  const mem = responseCache.get(key);
  if (mem?.data !== undefined) return mem.data;
  const stored = readStoredCache(key);
  if (stored?.data !== undefined) {
    responseCache.set(key, stored);
    return stored.data;
  }
  return null;
};

const readStoredCache = key => {
  try {
    const raw = window.localStorage.getItem(`${getStoragePrefix()}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeStoredCache = (key, entry) => {
  try {
    window.localStorage.setItem(
      `${getStoragePrefix()}${key}`,
      JSON.stringify(entry)
    );
  } catch {
    // Ignore storage quota or private browsing errors.
  }
};

const refreshCacheEntry = (key, fetcher) => {
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }
  const promise = (async () => {
    try {
      const data = await fetcher();
      const entry = { data, ts: Date.now() };
      responseCache.set(key, entry);
      writeStoredCache(key, entry);
      return data;
    } finally {
      inFlightRequests.delete(key);
    }
  })();
  inFlightRequests.set(key, promise);
  return promise;
};

const cachedGet = async (
  key,
  fetcher,
  { staleWhileRevalidate = true, forceRefresh = false } = {}
) => {
  if (!forceRefresh) {
    let cached = responseCache.get(key);
    if (!cached) {
      cached = readStoredCache(key);
      if (cached) responseCache.set(key, cached);
    }

    if (cached) {
      const age = Date.now() - cached.ts;
      if (age < CACHE_TTL_MS) {
        return cached.data;
      }
      if (staleWhileRevalidate && age < STALE_TTL_MS) {
        refreshCacheEntry(key, fetcher).catch(() => {});
        return cached.data;
      }
    }
  }

  return refreshCacheEntry(key, fetcher);
};

const fetchProductsRaw = async (cleanParams, options = {}) => {
  const sortedParams = Object.fromEntries(
    Object.entries(cleanParams).sort(([a], [b]) => a.localeCompare(b))
  );
  const cacheKey = `products:${JSON.stringify(sortedParams)}`;
  return cachedGet(
    cacheKey,
    async () => {
      const client = createClient();
      const response = await client.get('/api/v1/products', {
        params: sortedParams,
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
    },
    options
  );
};

/** Fetch paginated products from GET /api/v1/products. */
export const fetchProducts = async (params = {}, options = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );
  const paramKeys = Object.keys(cleanParams);
  const onlyPagination = paramKeys.every(
    k => k === 'page' || k === 'per_page'
  );
  const page = Number(cleanParams.page ?? 1);
  const perPage = Number(cleanParams.per_page ?? 20);

  // Share one initial page-1 request across Category, DiscountProducts, LatestProducts, and Products.
  if (onlyPagination && page === 1 && perPage <= 20) {
    const base = await fetchProductsRaw({ page: 1, per_page: 20 }, options);
    const total = Number(base.meta?.total ?? base.items.length);
    return {
      items: base.items.slice(0, perPage),
      meta: {
        ...base.meta,
        current_page: 1,
        per_page: perPage,
        total,
        last_page: Math.max(1, Math.ceil(total / perPage)),
      },
      links: base.links,
    };
  }

  return fetchProductsRaw(cleanParams, options);
};

/** Fetch single product details by slug or numeric ID from GET /api/v1/products/:slug. */
export const fetchProductDetails = async (slugOrId, options = {}) =>
  cachedGet(
    `product-details:${String(slugOrId)}`,
    async () => {
      const client = createClient();
      try {
        const response = await client.get(
          `/api/v1/products/${encodeURIComponent(slugOrId)}`
        );
        const data = response?.data?.data;
        return data ? normalizeProduct(data) : null;
      } catch (err) {
        if (err?.response?.status === 404 && /^\d+$/.test(String(slugOrId))) {
          const listRes = await fetchProducts(
            { page: 1, per_page: 20 },
            options
          );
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
        }
        throw err;
      }
    },
    options
  );

/** Fetch product categories tree from GET /api/v1/product-categories. */
export const fetchMenuCategories = async (options = {}) =>
  cachedGet(
    'menu-categories',
    async () => {
      const client = createClient();
      const res = await client.get('/api/v1/product-categories');
      const list = res?.data?.data;
      return Array.isArray(list) ? list : [];
    },
    options
  );

/** Derive product categories from the shared /api/v1/products listing. */
export const fetchProductCategories = async () =>
  cachedGet('product-categories', async () => {
    const { items } = await fetchProducts({ page: 1, per_page: 20 });
    const grouped = new Map();
    items.forEach(item => {
      const name = String(item?.category || '').trim();
      if (!name) return;
      if (!grouped.has(name)) {
        grouped.set(name, {
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          image: item.image,
          products_count: 1,
        });
      } else {
        grouped.get(name).products_count += 1;
      }
    });
    return Array.from(grouped.values());
  });

/** Fetch category details from GET /api/v1/product-categories/:slug. */
export const fetchCategoryDetails = async slug => {
  const client = createClient();
  const res = await client.get(
    `/api/v1/product-categories/${encodeURIComponent(slug)}`,
    { params: { with_counts: 1 } }
  );
  return res?.data?.data ?? null;
};

/** Fetch category products from GET /api/v1/product-categories/:slug/products. */
export const fetchCategoryProducts = async (slug, params = {}) => {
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
export const fetchBanners = async () =>
  cachedGet('banners', async () => {
    const client = createClient();
    const res = await client.get('/api/v1/banners');
    return Array.isArray(res?.data?.data) ? res.data.data : [];
  });

/** Fetch logos from GET /api/v1/logos (site config API). */
export const fetchLogos = async (options = {}) =>
  cachedGet(
    `site:${getSiteConfigApiBaseUrl()}:logos`,
    async () => {
      const client = createClient(getSiteConfigApiBaseUrl());
      const res = await client.get('/api/v1/logos');
      return Array.isArray(res?.data?.data) ? res.data.data : [];
    },
    options
  );

/** Fetch store settings from GET /api/v1/store-settings (site config API). */
export const fetchStoreSettings = async (options = {}) =>
  cachedGet(
    `site:${getSiteConfigApiBaseUrl()}:store-settings`,
    async () => {
      const client = createClient(getSiteConfigApiBaseUrl());
      const res = await client.get('/api/v1/store-settings');
      return res?.data?.data ?? null;
    },
    options
  );

/** Fetch company settings from GET /api/v1/company-settings (site config API). */
export const fetchCompanySettings = async (options = {}) =>
  cachedGet(
    `site:${getSiteConfigApiBaseUrl()}:company-settings`,
    async () => {
      const client = createClient(getSiteConfigApiBaseUrl());
      const res = await client.get('/api/v1/company-settings');
      return res?.data?.data ?? null;
    },
    options
  );

/** Fetch contact info from GET /api/v1/contact-info (site config API). */
export const fetchContactInfo = async (options = {}) =>
  cachedGet(
    `site:${getSiteConfigApiBaseUrl()}:contact-info`,
    async () => {
      const client = createClient(getSiteConfigApiBaseUrl());
      const res = await client.get('/api/v1/contact-info');
      return res?.data?.data ?? null;
    },
    options
  );

/** Fetch social links from GET /api/v1/social-links (site config API). */
export const fetchSocialLinks = async (options = {}) =>
  cachedGet(
    `site:${getSiteConfigApiBaseUrl()}:social-links`,
    async () => {
      const client = createClient(getSiteConfigApiBaseUrl());
      const res = await client.get('/api/v1/social-links');
      return res?.data?.data ?? null;
    },
    options
  );

/** Fetch delivery fee from GET /api/v1/delivery-fee?district=...&subtotal=... */
export const fetchDeliveryFee = async (district, subtotal = 0) => {
  const normalizedDistrict = String(district || '').trim();
  const numericSubtotal = Number(subtotal || 0);
  const cacheKey = `delivery-fee:${normalizedDistrict.toLowerCase()}:${numericSubtotal}`;
  return cachedGet(
    cacheKey,
    async () => {
      const isInside = normalizedDistrict.toLowerCase() === 'dhaka';
      const fallbackFee = isInside ? 60 : 120;
      const client = createClient();
      const res = await client.get('/api/v1/delivery-fee', {
        params: { district: normalizedDistrict, subtotal: numericSubtotal },
      });
      return (
        res?.data?.data ?? {
          zone: normalizedDistrict,
          fee: fallbackFee,
          base_fee: fallbackFee,
          free_delivery: false,
        }
      );
    },
    { staleWhileRevalidate: false }
  );
};

/** Validate coupon code via POST /api/v1/coupons/validate. */
export const validateCoupon = async (code, subtotal) => {
  const client = createClient();
  const res = await client.post('/api/v1/coupons/validate', {
    code,
    subtotal,
  });
  return res?.data;
};

/** Create order via POST /api/v1/orders. */
export const createOrder = async payload => {
  const client = createClient();
  try {
    const res = await client.post('/api/v1/orders', payload, {
      headers: { 'Content-Type': 'application/json' },
    });
    notifyStockUpdated(payload?.items || []);
    return res?.data;
  } catch (err) {
    notifyStockUpdated(payload?.items || []);
    throw err;
  }
};

/** Track order via GET /api/v1/orders/track?order_number=...&phone=... */
export const trackOrder = async (orderNumber, phone) => {
  const client = createClient();
  const res = await client.get('/api/v1/orders/track', {
    params: { order_number: orderNumber, phone },
  });
  return res?.data;
};

/** Submit contact form via POST /api/v1/contact. */
export const submitContact = async ({ name, email, phone, message }) => {
  const client = createClient();
  const formData = new FormData();
  formData.append('name', name);
  if (email) formData.append('email', email);
  if (phone) formData.append('phone', phone);
  formData.append('message', message);
  const res = await client.post('/api/v1/contact', formData);
  return res?.data;
};
