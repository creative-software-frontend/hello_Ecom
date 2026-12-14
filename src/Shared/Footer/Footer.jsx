import React, { useState } from 'react';
import Logo from '../../assets/logo1.png';
import Marquee from 'react-fast-marquee';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaTiktok,
  FaWhatsapp,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaTimes,
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useSiteConfig } from '../../Context/SiteConfigContext';

const SOCIAL_ITEMS = [
  { key: 'facebook', label: 'Facebook', Icon: FaFacebook },
  { key: 'twitter', label: 'Twitter', Icon: FaTwitter },
  { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
  { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
  { key: 'linkedin', label: 'LinkedIn', Icon: FaLinkedin },
  { key: 'tiktok', label: 'TikTok', Icon: FaTiktok },
];

const getPolicyItems = (storeInfo, contact) => [
  {
    key: 'faq',
    title: 'FAQ',
    body: `Order directly on ${storeInfo.name} without creating an account. For order help, call ${contact.phone || 'our support team'} or email ${contact.email || 'our support email'}.`,
  },
  {
    key: 'returns',
    title: 'Returns & Refunds',
    body: `Please inspect your items at delivery. If you receive a damaged or incorrect product from ${storeInfo.name}, contact us within 7 days at ${contact.phone || contact.email || 'our support desk'} for a replacement or refund.`,
  },
  {
    key: 'shipping',
    title: 'Shipping Policy',
    body: `We deliver across Bangladesh from ${contact.address}. Track your shipment anytime on our Track Order page using your order number and phone number.`,
  },
  {
    key: 'privacy',
    title: 'Privacy Policy',
    body: `${storeInfo.name} uses your name, phone number, and delivery address solely to process and deliver your orders securely.`,
  },
  {
    key: 'terms',
    title: 'Terms & Conditions',
    body: `All prices and stock availability on ${storeInfo.name} are subject to confirmation at checkout. Contact ${contact.email || contact.phone || 'us'} for any assistance.`,
  },
];

const isDialableNumber = value =>
  /^[+\d][\d\s()-]+$/.test(String(value || '').trim());

const formatWhatsappUrl = (rawNumber, explicitLink) => {
  if (explicitLink) return explicitLink;
  if (!isDialableNumber(rawNumber)) return '';
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return '';
  const normalized = digits.startsWith('88')
    ? digits
    : digits.startsWith('0')
      ? `88${digits}`
      : digits;
  return `https://wa.me/${normalized}`;
};

const columnVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: idx => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: idx * 0.1,
      ease: 'easeOut',
    },
  }),
};

const Footer = () => {
  const navigate = useNavigate();
  const { storeInfo, contact, social, logos } = useSiteConfig();
  const [activePolicy, setActivePolicy] = useState(null);
  const footerLogo = logos.footer || Logo;
  const policyItems = getPolicyItems(storeInfo, contact);
  const whatsappUrl = formatWhatsappUrl(contact.whatsapp, contact.whatsappLink);
  const whatsapp2Url = formatWhatsappUrl(
    contact.whatsapp2,
    contact.whatsapp2Link
  );

  const handleNavigateFeatured = () => {
    navigate('/');
    setTimeout(() => {
      document
        .getElementById('featured-products')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const tickerText = `${storeInfo.name}  •  Cash on Delivery Available  •  Fast Delivery Across Bangladesh  •  Help Line: ${contact.helpLine || contact.phone}  •  Support: ${contact.email}  •  `;

  return (
    <footer className="bg-sec-500 text-text-1-500 relative overflow-hidden">
      {/* Moving ambient background blobs */}
      <Motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full bg-white/5 blur-2xl"
        animate={{ x: [0, 28, 0], y: [0, 18, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 rounded-full bg-green-300/10 blur-2xl"
        animate={{ x: [0, -24, 0], y: [0, -18, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Continuous moving top ticker */}
      <div className="bg-sec-hover-500/80 border-b border-white/10 py-2 text-sm text-green-100">
        <Marquee gradient={false} speed={42} pauseOnHover>
          <span className="mx-4">{tickerText}</span>
          <span className="mx-4">{tickerText}</span>
        </Marquee>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-12 pb-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <Motion.div
            className="lg:col-span-1"
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.15 }}
            variants={columnVariants}
          >
            <Motion.div
              className="mb-2 inline-block"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.05 }}
            >
              <img
                className="h-16 object-contain"
                src={footerLogo}
                alt={storeInfo.name}
                referrerPolicy="no-referrer"
                onError={e => {
                  e.currentTarget.src = Logo;
                }}
              />
            </Motion.div>
            {storeInfo.customSlogan && (
              <p className="text-sm font-medium text-green-200 mb-2">
                {storeInfo.customSlogan}
              </p>
            )}
            <p className="text-text-1-500 mb-4">{storeInfo.description}</p>
            <div className="flex space-x-4">
              {SOCIAL_ITEMS.map(item => {
                const href = social[item.key];
                if (!href) return null;
                return (
                  <Motion.a
                    key={item.key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    whileHover={{ scale: 1.25, y: -3, rotate: 6 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                    className="text-text-1-500 hover:text-green-200 transition-colors inline-flex"
                  >
                    {React.createElement(item.Icon, { size: 20 })}
                  </Motion.a>
                );
              })}
            </div>
          </Motion.div>

          {/* Quick Links */}
          <Motion.div
            className="lg:col-span-1"
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.15 }}
            variants={columnVariants}
          >
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <Motion.li whileHover={{ x: 6 }} transition={{ duration: 0.18 }}>
                <Link
                  to="/"
                  className="text-text-1-500 hover:text-green-200 transition-colors inline-block"
                >
                  Home
                </Link>
              </Motion.li>
              <Motion.li whileHover={{ x: 6 }} transition={{ duration: 0.18 }}>
                <button
                  type="button"
                  onClick={handleNavigateFeatured}
                  className="text-text-1-500 hover:text-green-200 transition-colors"
                >
                  Products
                </button>
              </Motion.li>
              <Motion.li whileHover={{ x: 6 }} transition={{ duration: 0.18 }}>
                <Link
                  to="/track-order"
                  className="text-text-1-500 hover:text-green-200 transition-colors inline-block"
                >
                  Track Order
                </Link>
              </Motion.li>
            </ul>
          </Motion.div>

          {/* Customer Service */}
          <Motion.div
            className="lg:col-span-1"
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.15 }}
            variants={columnVariants}
          >
            <h4 className="text-lg font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2">
              {policyItems.map(item => (
                <Motion.li
                  key={item.key}
                  whileHover={{ x: 6 }}
                  transition={{ duration: 0.18 }}
                >
                  <button
                    type="button"
                    onClick={() => setActivePolicy(item)}
                    className="text-text-1-500 hover:text-green-200 transition-colors text-left"
                  >
                    {item.title}
                  </button>
                </Motion.li>
              ))}
            </ul>
          </Motion.div>

          {/* Contact Info */}
          <Motion.div
            className="lg:col-span-1"
            custom={3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.15 }}
            variants={columnVariants}
          >
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              {contact.address && (
                <Motion.div
                  className="flex items-start"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.18 }}
                >
                  <Motion.span
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="mt-1 mr-3 flex-shrink-0"
                  >
                    <FaMapMarkerAlt className="text-text-1-500" />
                  </Motion.span>
                  {contact.mapsEmbedUrl ? (
                    <a
                      href={contact.mapsEmbedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-1-500 hover:text-green-200 transition-colors"
                    >
                      {contact.address}
                    </a>
                  ) : (
                    <span className="text-text-1-500">{contact.address}</span>
                  )}
                </Motion.div>
              )}
              {contact.phone && (
                <Motion.div
                  className="flex items-center"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.18 }}
                >
                  <Motion.span
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      repeatDelay: 2,
                      ease: 'easeInOut',
                    }}
                    className="mr-3 flex-shrink-0"
                  >
                    <FaPhone className="text-text-1-500" />
                  </Motion.span>
                  {isDialableNumber(contact.phone) ? (
                    <a
                      href={`tel:${contact.phone}`}
                      className="text-text-1-500 hover:text-green-200 transition-colors"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <span className="text-text-1-500">{contact.phone}</span>
                  )}
                </Motion.div>
              )}
              {contact.phone2 && (
                <Motion.div
                  className="flex items-center"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.18 }}
                >
                  <FaPhone className="mr-3 flex-shrink-0 text-text-1-500" />
                  {isDialableNumber(contact.phone2) ? (
                    <a
                      href={`tel:${contact.phone2}`}
                      className="text-text-1-500 hover:text-green-200 transition-colors"
                    >
                      {contact.phone2}
                    </a>
                  ) : (
                    <span className="text-text-1-500">{contact.phone2}</span>
                  )}
                </Motion.div>
              )}
              {contact.whatsapp && (
                <Motion.div
                  className="flex items-center"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.18 }}
                >
                  <Motion.span
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="mr-3 flex-shrink-0"
                  >
                    <FaWhatsapp className="text-text-1-500" />
                  </Motion.span>
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-1-500 hover:text-green-200 transition-colors"
                    >
                      {contact.whatsapp}
                    </a>
                  ) : (
                    <span className="text-text-1-500">{contact.whatsapp}</span>
                  )}
                </Motion.div>
              )}
              {contact.whatsapp2 && (
                <Motion.div
                  className="flex items-center"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.18 }}
                >
                  <FaWhatsapp className="mr-3 flex-shrink-0 text-text-1-500" />
                  {whatsapp2Url ? (
                    <a
                      href={whatsapp2Url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-1-500 hover:text-green-200 transition-colors"
                    >
                      {contact.whatsapp2}
                    </a>
                  ) : (
                    <span className="text-text-1-500">{contact.whatsapp2}</span>
                  )}
                </Motion.div>
              )}
              {contact.email && (
                <Motion.div
                  className="flex items-center"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.18 }}
                >
                  <FaEnvelope className="mr-3 flex-shrink-0 text-text-1-500" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-text-1-500 hover:text-green-200 transition-colors break-all"
                  >
                    {contact.email}
                  </a>
                </Motion.div>
              )}
            </div>
          </Motion.div>
        </div>

        {/* Copyright */}
        <Motion.div
          className="mt-8 pt-6 border-t border-white/10 text-center text-text-1-500 text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <p>
            &copy; {new Date().getFullYear()} {storeInfo.name}. All rights
            reserved. || Design And Developed by{' '}
            <Link
              className="text-blue-400 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
              to="https://creativesoftware.com.bd/"
            >
              Creative Software
            </Link>
          </p>
        </Motion.div>
      </div>

      <AnimatePresence>
        {activePolicy && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setActivePolicy(null)}
          >
            <Motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 16 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="bg-white text-text-2-500 rounded-xl max-w-lg w-full p-6 shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close"
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              >
                <FaTimes size={18} />
              </button>
              <h3 className="text-xl font-bold mb-3">{activePolicy.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {activePolicy.body}
              </p>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default Footer;
