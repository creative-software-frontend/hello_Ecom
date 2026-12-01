import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  fetchContactInfo,
  fetchLogos,
  fetchSocialLinks,
  fetchStoreSettings,
} from '../services/api';

const StoreContext = createContext();

const DEFAULT_STORE = {
  name: 'Hello BD Bazar',
  slogan: 'Best Natural Shop in Dhaka',
  description:
    'Your trusted online shopping destination for quality products at affordable prices.',
  headerLogo: null,
  footerLogo: null,
  favicon: null,
  contact: {
    phone: '01400456785',
    whatsapp: '01400456785',
    whatsappLink: 'https://wa.me/8801400456785',
    email: 'info@hellobdbazar.com',
    career: '',
    address: 'Dhaka, Bangladesh',
  },
  social: {
    facebook: '',
    instagram: '',
    youtube: '',
    tiktok: '',
  },
};

const formatWhatsAppLink = (rawNumber, explicitLink) => {
  if (explicitLink) return explicitLink;
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return DEFAULT_STORE.contact.whatsappLink;
  const normalized = digits.startsWith('88') ? digits : `88${digits}`;
  return `https://wa.me/${normalized}`;
};

export const StoreProvider = ({ children }) => {
  const [store, setStore] = useState(DEFAULT_STORE);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    let active = true;

    const loadStoreMeta = async () => {
      const [settingsRes, contactRes, socialRes, logosRes] =
        await Promise.allSettled([
          fetchStoreSettings(),
          fetchContactInfo(),
          fetchSocialLinks(),
          fetchLogos(),
        ]);

      if (!active) return;

      const settings =
        settingsRes.status === 'fulfilled' ? settingsRes.value : null;
      const contactInfo =
        contactRes.status === 'fulfilled' ? contactRes.value : null;
      const socialLinks =
        socialRes.status === 'fulfilled' ? socialRes.value : null;
      const logos =
        logosRes.status === 'fulfilled' && Array.isArray(logosRes.value)
          ? logosRes.value
          : [];

      const findLogo = type =>
        logos.find(item => item.type === type)?.file_path || null;

      const phone =
        settings?.contact?.phone ||
        contactInfo?.call_use ||
        DEFAULT_STORE.contact.phone;
      const whatsapp =
        settings?.contact?.whatsapp ||
        contactInfo?.whatsapp ||
        DEFAULT_STORE.contact.whatsapp;

      const nextStore = {
        name: settings?.name || DEFAULT_STORE.name,
        slogan: settings?.slogan || DEFAULT_STORE.slogan,
        description: settings?.description || DEFAULT_STORE.description,
        headerLogo:
          settings?.logo_url ||
          findLogo('header_logo') ||
          findLogo('website_logo') ||
          null,
        footerLogo:
          settings?.logo_url ||
          findLogo('footer_logo') ||
          findLogo('website_logo') ||
          null,
        favicon: findLogo('favicon') || null,
        contact: {
          phone,
          phone2: settings?.contact?.phone_2 || null,
          whatsapp,
          whatsappLink: formatWhatsAppLink(
            whatsapp,
            settings?.contact?.whatsapp_link
          ),
          email:
            settings?.contact?.email ||
            contactInfo?.email ||
            DEFAULT_STORE.contact.email,
          career: contactInfo?.career || '',
          address: settings?.contact?.address || DEFAULT_STORE.contact.address,
          mapsEmbedUrl: settings?.contact?.maps_embed_url || null,
        },
        social: {
          facebook: settings?.social?.facebook || socialLinks?.facebook || '',
          instagram: settings?.social?.instagram || socialLinks?.instagram || '',
          youtube: settings?.social?.youtube || socialLinks?.youtube || '',
          tiktok: settings?.social?.tiktok || socialLinks?.tiktok || '',
        },
      };

      setStore(nextStore);

      if (nextStore.name && nextStore.name !== DEFAULT_STORE.name) {
        document.title = nextStore.name;
      }
      if (nextStore.favicon) {
        const iconEl = document.querySelector("link[rel~='icon']");
        if (iconEl) iconEl.href = nextStore.favicon;
      }
    };

    loadStoreMeta();
    return () => {
      active = false;
    };
  }, []);

  return (
    <StoreContext.Provider
      value={{ store, selectedCategory, setSelectedCategory }}
    >
      {children}
    </StoreContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => useContext(StoreContext);
