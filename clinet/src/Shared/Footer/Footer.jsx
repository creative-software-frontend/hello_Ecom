import React from 'react';
import Logo from '../../assets/logo1.png';
import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useStore } from '../../Context/StoreContext';

const Footer = () => {
  const { store } = useStore();
  const { social, contact } = store;

  return (
    <footer className="bg-sec-500 text-text-1-500 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="mb-3">
              <img
                className="h-16 w-auto object-contain"
                src={store?.footerLogo || Logo}
                alt={store?.name || 'Hello BD Bazar'}
                referrerPolicy="no-referrer"
                onError={e => {
                  if (e.currentTarget.dataset.fallback) return;
                  e.currentTarget.dataset.fallback = '1';
                  e.currentTarget.src = Logo;
                }}
              />
            </div>
            <p className="text-text-1-500 mb-4">{store.description}</p>
            <div className="flex space-x-4">
              {social?.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  <FaFacebook size={20} />
                </a>
              )}
              {social?.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  <FaInstagram size={20} />
                </a>
              )}
              {social?.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  <FaYoutube size={20} />
                </a>
              )}
              {social?.tiktok && (
                <a
                  href={social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  <FaTiktok size={20} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <a
                  href="/#featured-products"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Products
                </a>
              </li>
              <li>
                <a
                  href="/#categories-section"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Categories
                </a>
              </li>
              <li>
                <Link
                  to="/track-order"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/track-order"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-text-1-500 hover:text-gray-300 transition-colors"
                >
                  Customer Support
                </Link>
              </li>
              {contact?.whatsappLink && (
                <li>
                  <a
                    href={contact.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-1-500 hover:text-gray-300 transition-colors"
                  >
                    WhatsApp Support
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              <div className="flex items-start">
                <FaMapMarkerAlt className="mt-1 mr-3 text-text-1-500 shrink-0" />
                <span className="text-text-1-500">{contact.address}</span>
              </div>
              <div className="flex items-center">
                <FaPhone className="mr-3 text-text-1-500 shrink-0" />
                <a
                  href={`tel:${contact.phone}`}
                  className="text-text-1-500 hover:underline"
                >
                  {contact.phone}
                </a>
              </div>
              <div className="flex items-center">
                <FaEnvelope className="mr-3 text-text-1-500 shrink-0" />
                <a
                  href={`mailto:${contact.email}`}
                  className="text-text-1-500 hover:underline break-all"
                >
                  {contact.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-white/20 text-center text-text-1-500 text-sm">
          <p>
            &copy; {new Date().getFullYear()} {store.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
