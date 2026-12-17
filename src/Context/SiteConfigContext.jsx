import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import HeaderLogoFallback from '../assets/logo.png';
import FooterLogoFallback from '../assets/logo1.png';
import { getSiteConfigApiBaseUrl, resolveImageUrl } from '../data/catalog';
import {
  fetchCompanySettings,
  fetchContactInfo,
  fetchLogos,
  fetchMenuCategories,
  fetchProductCategories,
  fetchSocialLinks,
  fetchStoreSettings,
  getCachedApiData,
} from '../services/api';

const SiteConfigContext = createContext(null);

const DEFAULT_MARQUEE = 'Hello bd bazar';
const DEFAULT_STORE_NAME = 'Hello bd bazar';
const DEFAULT_STORE_DESCRIPTION =
  'Your trusted online shopping destination for quality products at affordable prices.';
const DEFAULT_ADDRESS = 'Dhaka, Bangladesh';
const DEFAULT_MAP_URL = 'https://maps.google.com/?q=Dhaka+Bangladesh';
const DEFAULT_EMAIL = 'info@hellobdbazar.com';
const DEFAULT_PHONE = '01412345671';
const DEFAULT_HELPLINE = '01467899789';
const DEFAULT_SLOGAN = 'Hello bd bazar';
const REFRESH_THROTTLE_MS = 30000;

const firstNonEmpty = (...values) => {
  for (const val of values) {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed) return trimmed;
    } else if (val !== null && val !== undefined) {
      const str = String(val).trim();
      if (str) return str;
    }
  }
  return '';
};

const normalizeExternalUrl = url => {
  const clean = firstNonEmpty(url);
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  if (clean.startsWith('//')) return `https:${clean}`;
  return `https://${clean}`;
};

const canLoadImage = url =>
  new Promise(resolve => {
    if (!url) {
      resolve(false);
      return;
    }
    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => resolve(true);
    probe.onerror = () => resolve(false);
    probe.src = url;
  });

const pickLogoUrl = (logos, storeSettings, preferredType) => {
  const siteBase = getSiteConfigApiBaseUrl();
  if (Array.isArray(logos)) {
    const matched =
      logos.find(item => item?.type === preferredType && item?.file_path) ||
      logos.find(item => item?.type === 'website_logo' && item?.file_path);
    if (matched?.file_path) {
      return resolveImageUrl(matched.file_path, '', siteBase);
    }
  }
  if (preferredType !== 'favicon' && storeSettings?.logo_url) {
    return resolveImageUrl(storeSettings.logo_url, '', siteBase);
  }
  return '';
};

const buildSiteConfig = ({
  logos,
  contactInfo,
  socialLinks,
  storeSettings,
  companySettings,
}) => {
  const storeName = firstNonEmpty(
    storeSettings?.name,
    companySettings?.office_name
  );
  const apiPhone = firstNonEmpty(
    storeSettings?.contact?.phone,
    companySettings?.phone,
    contactInfo?.call_use,
    companySettings?.whatsapp,
    contactInfo?.whatsapp,
    storeSettings?.contact?.whatsapp,
    storeSettings?.contact?.phone_2,
    companySettings?.phone_2
  );
  const phone = firstNonEmpty(apiPhone, DEFAULT_PHONE);
  const rawPhone2 = firstNonEmpty(
    storeSettings?.contact?.phone_2,
    companySettings?.phone_2,
    companySettings?.sales_hotline
  );
  const phone2 = rawPhone2 && rawPhone2 !== phone ? rawPhone2 : '';
  const apiContactEmail =
    contactInfo?.email &&
    contactInfo.email !== contactInfo?.career &&
    !/^niloy/i.test(String(contactInfo.email).trim())
      ? contactInfo.email
      : '';
  const email = firstNonEmpty(
    storeSettings?.contact?.email,
    companySettings?.email,
    apiContactEmail,
    companySettings?.career,
    DEFAULT_EMAIL
  );

  const mergedSocial = {};
  const addSocialEntries = source => {
    if (!source || typeof source !== 'object') return;
    Object.entries(source).forEach(([key, value]) => {
      const normalized = normalizeExternalUrl(value);
      if (normalized) {
        mergedSocial[key] = normalized;
      }
    });
  };
  addSocialEntries(storeSettings?.social);
  addSocialEntries(socialLinks);

  const rawSlogan = firstNonEmpty(
    storeSettings?.slogan,
    companySettings?.slogan,
    contactInfo?.marquee,
    storeSettings?.announcement,
    DEFAULT_SLOGAN
  );
  const whatsapp = firstNonEmpty(
    storeSettings?.contact?.whatsapp,
    companySettings?.whatsapp,
    contactInfo?.whatsapp,
    companySettings?.phone,
    contactInfo?.call_use,
    storeSettings?.contact?.phone,
    DEFAULT_PHONE
  );
  const rawWhatsapp2 = firstNonEmpty(
    storeSettings?.contact?.whatsapp_2,
    companySettings?.whatsapp_2
  );
  const whatsapp2 =
    rawWhatsapp2 && rawWhatsapp2 !== whatsapp ? rawWhatsapp2 : '';

  const helpLine = firstNonEmpty(
    storeSettings?.contact?.pabx_hotline,
    companySettings?.pabx_hotline,
    companySettings?.sales_hotline,
    companySettings?.phone,
    contactInfo?.call_use,
    storeSettings?.contact?.phone,
    DEFAULT_HELPLINE
  );

  return {
    storeInfo: {
      name: storeName || DEFAULT_STORE_NAME,
      isCustomName: Boolean(storeName),
      customSlogan: rawSlogan,
      slogan: rawSlogan || DEFAULT_MARQUEE,
      description: firstNonEmpty(
        storeSettings?.description,
        companySettings?.description,
        DEFAULT_STORE_DESCRIPTION
      ),
    },
    contact: {
      phone,
      helpLine,
      phone2,
      whatsapp,
      whatsappLink: normalizeExternalUrl(storeSettings?.contact?.whatsapp_link),
      whatsapp2,
      whatsapp2Link: normalizeExternalUrl(
        storeSettings?.contact?.whatsapp_2_link
      ),
      email,
      address: firstNonEmpty(
        storeSettings?.contact?.address,
        companySettings?.address,
        DEFAULT_ADDRESS
      ),
      mapsEmbedUrl: normalizeExternalUrl(
        firstNonEmpty(
          storeSettings?.contact?.maps_embed_url,
          companySettings?.map_url,
          DEFAULT_MAP_URL
        )
      ),
    },
    social: mergedSocial,
    rawLogos: {
      header: pickLogoUrl(logos, storeSettings, 'header_logo'),
      footer: pickLogoUrl(logos, storeSettings, 'footer_logo'),
      favicon: pickLogoUrl(logos, storeSettings, 'favicon'),
    },
  };
};

/** Provide live API-driven header, footer, logo, and contact configuration across the app. */
export const SiteConfigProvider = ({ children }) => {
  const siteBase = getSiteConfigApiBaseUrl();
  const [rawState, setRawState] = useState(() => ({
    logos: getCachedApiData(`site:${siteBase}:logos`),
    contactInfo: getCachedApiData(`site:${siteBase}:contact-info`),
    socialLinks: getCachedApiData(`site:${siteBase}:social-links`),
    storeSettings: getCachedApiData(`site:${siteBase}:store-settings`),
    companySettings: getCachedApiData(`site:${siteBase}:company-settings`),
    categories: getCachedApiData('menu-categories'),
  }));
  const [resolvedLogos, setResolvedLogos] = useState({
    header: HeaderLogoFallback,
    footer: FooterLogoFallback,
    favicon: '',
  });
  const [loading, setLoading] = useState(true);
  const lastFetchedAtRef = useRef(0);

  const refreshSiteConfig = useCallback(async () => {
    lastFetchedAtRef.current = Date.now();
    try {
      const [
        logosRes,
        contactRes,
        socialRes,
        settingsRes,
        companyRes,
        categoriesRes,
      ] = await Promise.allSettled([
        fetchLogos({ forceRefresh: true }),
        fetchContactInfo({ forceRefresh: true }),
        fetchSocialLinks({ forceRefresh: true }),
        fetchStoreSettings({ forceRefresh: true }),
        fetchCompanySettings({ forceRefresh: true }),
        fetchMenuCategories({ forceRefresh: true }),
      ]);

      let nextCategories =
        categoriesRes.status === 'fulfilled' &&
        Array.isArray(categoriesRes.value) &&
        categoriesRes.value.length > 0
          ? categoriesRes.value
          : null;

      if (!nextCategories) {
        try {
          const derived = await fetchProductCategories();
          if (Array.isArray(derived) && derived.length > 0) {
            nextCategories = derived;
          }
        } catch {
          // Keep existing cached categories if fallback fails.
        }
      }

      setRawState(prev => ({
        logos:
          logosRes.status === 'fulfilled' && logosRes.value !== null
            ? logosRes.value
            : prev.logos,
        contactInfo:
          contactRes.status === 'fulfilled' && contactRes.value !== null
            ? contactRes.value
            : prev.contactInfo,
        socialLinks:
          socialRes.status === 'fulfilled' && socialRes.value !== null
            ? socialRes.value
            : prev.socialLinks,
        storeSettings:
          settingsRes.status === 'fulfilled' && settingsRes.value !== null
            ? settingsRes.value
            : prev.storeSettings,
        companySettings:
          companyRes.status === 'fulfilled' && companyRes.value !== null
            ? companyRes.value
            : prev.companySettings,
        categories: nextCategories ?? prev.categories,
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteConfig();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastFetchedAtRef.current >= REFRESH_THROTTLE_MS) {
        refreshSiteConfig();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refreshSiteConfig]);

  const config = useMemo(() => buildSiteConfig(rawState), [rawState]);

  useEffect(() => {
    let active = true;
    const { header, footer, favicon } = config.rawLogos;

    Promise.all([
      canLoadImage(header),
      canLoadImage(footer),
      canLoadImage(favicon),
    ]).then(([headerOk, footerOk, faviconOk]) => {
      if (!active) return;
      setResolvedLogos({
        header: headerOk ? header : HeaderLogoFallback,
        footer: footerOk ? footer : FooterLogoFallback,
        favicon: faviconOk ? favicon : '',
      });
    });

    return () => {
      active = false;
    };
  }, [config.rawLogos]);

  useEffect(() => {
    if (config.storeInfo.isCustomName) {
      document.title = config.storeInfo.name;
    }
  }, [config.storeInfo.isCustomName, config.storeInfo.name]);

  useEffect(() => {
    if (!resolvedLogos.favicon) return;
    const iconLink = document.querySelector("link[rel~='icon']");
    if (iconLink) {
      iconLink.href = resolvedLogos.favicon;
    }
  }, [resolvedLogos.favicon]);

  const categories = useMemo(() => {
    const list = Array.isArray(rawState.categories) ? rawState.categories : [];
    return list
      .filter(cat => cat && (cat.name || cat.title))
      .sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999));
  }, [rawState.categories]);

  const value = useMemo(
    () => ({
      storeInfo: config.storeInfo,
      contact: config.contact,
      social: config.social,
      logos: resolvedLogos,
      categories,
      loading,
      refreshSiteConfig,
    }),
    [config, resolvedLogos, categories, loading, refreshSiteConfig]
  );

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  );
};

/** Access dynamic store settings, logos, social links, and contact details. */
// eslint-disable-next-line react-refresh/only-export-components
export const useSiteConfig = () => {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used within a SiteConfigProvider');
  }
  return ctx;
};
