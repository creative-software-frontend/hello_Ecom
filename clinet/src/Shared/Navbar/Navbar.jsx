import React, { useRef, useState } from 'react';
import Logo from '../../assets/logo.png';
import Marquee from 'react-fast-marquee';
import { Link } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useStore } from '../../Context/StoreContext';
import CartDropdown from '../../Components/CartDropdown/CartDropdown';
import CheckoutModal from '../../Components/Modal/CheckoutModal';
import {
  PRODUCTS,
  getApiBaseUrl,
  handleImageError,
  resolveImageUrl,
} from '../../data/catalog';
import { fetchProducts } from '../../services/api';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const { cartItems, totalQuantity, showCart, setShowCart } = useCart();
  const { store } = useStore();
  const [searchResults, setSearchResults] = useState([]);
  const typingTimeoutRef = useRef(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const handleChange = e => {
    const value = e.target.value;
    setSearchQuery(value);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      fetchResults(value);
    }, 400);
  };

  const fetchResults = async query => {
    const q = query.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }

    const searchLocally = () => {
      const lower = q.toLowerCase();
      return PRODUCTS.filter(
        item =>
          item.title?.toLowerCase().includes(lower) ||
          item.long_description?.toLowerCase().includes(lower) ||
          item.category?.toLowerCase().includes(lower)
      );
    };

    if (!getApiBaseUrl()) {
      setSearchResults(searchLocally());
      return;
    }

    try {
      const { items } = await fetchProducts({ search: q, per_page: 15 });
      setSearchResults(items);
    } catch (err) {
      console.error('Search failed, falling back to local catalog:', err);
      setSearchResults(searchLocally());
    }
  };

  const renderSearchDropdown = () => {
    if (searchResults.length === 0 || !isSearchFocused) return null;
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50 max-h-[420px] overflow-y-auto">
        <div className="py-2">
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Search Results ({searchResults.length})
          </div>
          {searchResults.map(item => (
            <Link
              key={item.id}
              to={`/product-details/${item.slug || item.id}`}
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center px-4 py-3 hover:bg-green-50 transition-colors border-b border-gray-100 last:border-b-0"
            >
              <div className="flex-shrink-0 mr-3">
                <img
                  src={resolveImageUrl(item.image, 'product')}
                  alt={item.title || item.name}
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                  className="w-10 h-10 rounded object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {item.title || item.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {item.short_description || item.category || ''}
                </p>
              </div>
              <div className="ml-2">
                <span className="text-green-600 font-semibold">
                  ৳{item.sale_price ?? item.price}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  };

  const phone = store?.contact?.phone || '01400456785';

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="bg-sec-500 h-9 flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-6 text-[15px] text-text-1-500">
          <Marquee>
            পণ্য আপনার হাতের মুঠোয়, এক ক্লিকে পণ্য বুঝে পেয়ে , ডেলিভারি
            ম্যানকে পেমেন্ট করুন। Thanks for shopping
          </Marquee>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/">
              <img
                className="h-14 w-auto object-contain"
                src={store?.headerLogo || Logo}
                alt={store?.name || 'Hello BD Bazar'}
                referrerPolicy="no-referrer"
                onError={e => {
                  if (e.currentTarget.dataset.fallback) return;
                  e.currentTarget.dataset.fallback = '1';
                  e.currentTarget.src = Logo;
                }}
              />
            </Link>
          </div>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 mx-4 relative">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search natural products..."
                className="w-full border-2 border-gray-200 rounded-md bg-green-50 px-6 py-3 focus:outline-none focus:border-green-500 transition-colors shadow-sm"
                value={searchQuery}
                onChange={handleChange}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              />
              <button
                type="button"
                onClick={() => fetchResults(searchQuery)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-green-600"
                aria-label="Search"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </div>
            {renderSearchDropdown()}
          </div>

          {/* Nav Links + Contact + Cart */}
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex items-center space-x-4 text-sm font-medium text-gray-700 mr-2">
              <Link
                to="/track-order"
                className="hover:text-sec-500 transition-colors whitespace-nowrap"
              >
                Track Order
              </Link>
              <Link
                to="/contact"
                className="hover:text-sec-500 transition-colors whitespace-nowrap"
              >
                Contact
              </Link>
            </div>

            <div className="hidden md:flex items-center">
              <div className="w-8 h-8 rounded-full bg-[#92e6a7] flex items-center justify-center mr-2">
                <svg
                  className="w-5 h-5 text-sec-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500">Help Line</p>
                <a href={`tel:${phone}`} className="text-sm font-medium">
                  {phone}
                </a>
              </div>
            </div>

            {/* Cart */}
            <div className="relative">
              <button
                onClick={() => setShowCart(!showCart)}
                className="p-2 rounded-full text-gray-700 hover:bg-gray-100 focus:outline-none relative"
                aria-label="Open Cart"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full px-1.5">
                  {totalQuantity}
                </span>
              </button>

              {showCart && (
                <CartDropdown
                  setShowCart={setShowCart}
                  openCheckoutModal={() => setIsCheckoutModalOpen(true)}
                />
              )}
            </div>

            <CheckoutModal
              isOpen={isCheckoutModalOpen}
              onClose={() => setIsCheckoutModalOpen(false)}
              cartItems={cartItems}
            />

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-700 hover:text-sec-500 focus:outline-none"
                aria-label="Toggle Menu"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {isMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-3 sm:px-3 bg-white border-t">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search natural products..."
                  className="w-full border-2 border-gray-200 rounded-md bg-green-50 px-4 py-2.5 focus:outline-none focus:border-green-500"
                  value={searchQuery}
                  onChange={handleChange}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() =>
                    setTimeout(() => setIsSearchFocused(false), 200)
                  }
                />
                {renderSearchDropdown()}
              </div>

              <div className="flex flex-col space-y-2 px-1 text-sm font-medium text-gray-700">
                <Link
                  to="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="py-1.5 hover:text-sec-500"
                >
                  Home
                </Link>
                <Link
                  to="/track-order"
                  onClick={() => setIsMenuOpen(false)}
                  className="py-1.5 hover:text-sec-500"
                >
                  Track Order
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="py-1.5 hover:text-sec-500"
                >
                  Contact
                </Link>
              </div>

              <div className="pt-3 pb-2 border-t border-gray-200">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-[#92e6a7] flex items-center justify-center mr-2">
                    <svg
                      className="w-5 h-5 text-sec-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Help Line</p>
                    <a href={`tel:${phone}`} className="text-sm font-medium">
                      {phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
