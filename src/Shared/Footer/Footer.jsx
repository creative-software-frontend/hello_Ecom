import React, { useEffect, useState } from 'react';
import Logo from '../../assets/logo1.png';
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { resolveImageUrl } from '../../data/catalog';
import {
  fetchContactInfo,
  fetchLogos,
  fetchSocialLinks,
  fetchStoreSettings,
} from '../../services/api';

const Footer = () => {
  const navigate = useNavigate();
  const [footerLogo, setFooterLogo] = useState(Logo);
  const [contact, setContact] = useState({
    phone: '',
    email: '',
    address: 'Dhaka, Bangladesh',
  });
  const [social, setSocial] = useState({});
  const [storeInfo, setStoreInfo] = useState({
    name: 'Hello BD Bazar',
    description:
      'Your trusted online shopping destination for quality products at affordable prices.',
  });

  useEffect(() => {
    let active = true;

    fetchLogos()
      .then(logos => {
        if (!active || !Array.isArray(logos)) return;
        const found =
          logos.find(l => l.type === 'footer_logo') ||
          logos.find(l => l.type === 'website_logo');
        if (found?.file_path) setFooterLogo(resolveImageUrl(found.file_path, ''));
      })
      .catch(() => {});

    fetchContactInfo()
      .then(info => {
        if (!active || !info) return;
        setContact(prev => ({
          ...prev,
          phone: info.call_use || info.whatsapp || prev.phone,
          email: info.email || prev.email,
        }));
      })
      .catch(() => {});

    fetchSocialLinks()
      .then(links => {
        if (!active || !links) return;
        setSocial(links);
      })
      .catch(() => {});

    fetchStoreSettings()
      .then(settings => {
        if (!active || !settings) return;
        setStoreInfo(prev => ({
          name: settings.name || prev.name,
          description: settings.description || prev.description,
        }));
        if (settings.contact) {
          setContact(prev => ({
            phone: settings.contact.phone || prev.phone,
            email: settings.contact.email || prev.email,
            address: settings.contact.address || prev.address,
          }));
        }
        if (settings.social) {
          setSocial(prev => ({ ...settings.social, ...prev }));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="bg-sec-500 text-text-1-500 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="mb-2">
              <img
                className="h-16 object-contain"
                src={footerLogo}
                alt={storeInfo.name}
                referrerPolicy="no-referrer"
                onError={e => {
                  e.currentTarget.src = Logo;
                }}
              />
            </div>
            <p className="text-text-1-500 mb-4">{storeInfo.description}</p>
            <div className="flex space-x-4">
              {social.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  <FaFacebook size={20} />
                </a>
              )}
              {social.twitter && (
                <a
                  href={social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  <FaTwitter size={20} />
                </a>
              )}
              {social.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  <FaInstagram size={20} />
                </a>
              )}
              {social.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  <FaYoutube size={20} />
                </a>
              )}
              {social.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  <FaLinkedin size={20} />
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
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/');
                    setTimeout(() => {
                      document
                        .getElementById('featured-products')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Products
                </button>
              </li>
              <li>
                <Link
                  to="/track-order"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Returns & Refunds
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Shipping Policy
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-text-1-500 hover:text-gray-400 transition-colors"
                >
                  Terms & Conditions
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              <div className="flex items-start">
                <FaMapMarkerAlt className="mt-1 mr-3 text-text-1-500" />
                <span className="text-text-1-500">{contact.address}</span>
              </div>
              {contact.phone && (
                <div className="flex items-center">
                  <FaPhone className="mr-3 text-text-1-500" />
                  <span className="text-text-1-500">{contact.phone}</span>
                </div>
              )}
              {contact.email && (
                <div className="flex items-center">
                  <FaEnvelope className="mr-3 text-text-1-500" />
                  <span className="text-text-1-500">{contact.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 text-center text-text-1-500 text-sm">
          <p>
            &copy; {new Date().getFullYear()} {storeInfo.name}. All rights
            reserved. || Design And Developed by{' '}
            <Link
              className="text-blue-400"
              target="_blank"
              rel="noopener noreferrer"
              to="https://creativesoftware.com.bd/"
            >
              Creative Software
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
