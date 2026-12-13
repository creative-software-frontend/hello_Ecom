import React, { useEffect, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import ProductsCard from '../ProductCard/ProductsCard';
import Spinner from '../../Shared/Spinner/Spinner';
import { fetchProducts, STOCK_UPDATED_EVENT } from '../../services/api';
import { useCarousel } from '../../hooks/useCarousel';

const ITEMS_PER_PAGE = 8;

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => {
    let active = true;
    const load = async (page, forceRefresh = false) => {
      try {
        if (!forceRefresh) {
          setLoading(true);
          setError('');
        }
        const { items, meta } = await fetchProducts(
          {
            page,
            per_page: ITEMS_PER_PAGE,
          },
          { forceRefresh }
        );
        if (!active) return;
        setProducts(Array.isArray(items) ? items : []);
        setCurrentPage(Number(meta?.current_page) || page);
        setLastPage(Number(meta?.last_page) || 1);
      } catch (err) {
        console.error('Error fetching products:', err);
        if (active && !forceRefresh) {
          setProducts([]);
          setError('Failed to load products from API.');
        }
      } finally {
        if (active && !forceRefresh) setLoading(false);
      }
    };

    load(currentPage, false);

    const handleStockUpdated = () => {
      load(currentPage, true);
    };
    window.addEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    return () => {
      active = false;
      window.removeEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    };
  }, [currentPage]);

  const {
    slides,
    currentIndex,
    setCurrentIndex,
    visibleItems,
    maxIndex,
    nextSlide,
    prevSlide,
  } = useCarousel({ items: products, autoSlideMs: 4000, desktopCols: 4 });

  const handleNext = () => {
    if (currentPage < lastPage) {
      setCurrentIndex(0);
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 1) {
      setCurrentIndex(0);
      setCurrentPage(prev => prev - 1);
    }
  };

  return (
    <div id="featured-products" className="bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-text-2-500">
              Featured Products
            </h2>
            <p className="text-text-3-500 mt-2">
              Discover our most popular items
            </p>
          </div>
          {products.length > 1 && (
            <div className="hidden md:flex space-x-2 mt-4 md:mt-0">
              <button
                onClick={prevSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500 transition-colors"
                aria-label="Previous Featured Products"
              >
                <FaChevronLeft />
              </button>
              <button
                onClick={nextSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500 transition-colors"
                aria-label="Next Featured Products"
              >
                <FaChevronRight />
              </button>
            </div>
          )}
        </div>

        {/* Product Slider or Loader */}
        {loading ? (
          <div className="flex justify-center items-center py-10">
            <Spinner />
          </div>
        ) : error ? (
          <p className="text-center text-red-500 py-10">{error}</p>
        ) : products.length > 0 ? (
          <div className="relative">
            <div className="overflow-hidden -mx-2">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${
                    currentIndex * (100 / visibleItems)
                  }%)`,
                }}
              >
                {slides.map((product, idx) => (
                  <div
                    key={`${product.id}-${idx}`}
                    className="flex-shrink-0 px-2 py-1"
                    style={{ flex: `0 0 ${100 / visibleItems}%` }}
                  >
                    <ProductsCard product={product} />
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Navigation */}
            <div className="flex justify-center mt-6 space-x-4 md:hidden">
              <button
                onClick={prevSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-green-100 text-text-2-500 transition-colors"
                aria-label="Previous Featured Products"
              >
                <FaChevronLeft />
              </button>
              <button
                onClick={nextSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-green-100 text-text-2-500 transition-colors"
                aria-label="Next Featured Products"
              >
                <FaChevronRight />
              </button>
            </div>

            {/* Dots */}
            <div className="flex justify-center py-2 mt-2 space-x-2">
              {Array.from({
                length: Math.ceil(slides.length / visibleItems),
              }).map((_, index) => (
                <button
                  key={index}
                  onClick={() =>
                    setCurrentIndex(Math.min(index * visibleItems, maxIndex))
                  }
                  className={`w-2 h-2 rounded-full transition-all ${
                    currentIndex >= index * visibleItems &&
                    currentIndex < (index + 1) * visibleItems
                      ? 'bg-text-3-500 w-6'
                      : 'bg-sec-500'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500">No products found.</p>
        )}

        {/* API Pagination */}
        {lastPage > 1 && (
          <div className="flex items-center justify-end gap-3 mt-10">
            <button
              onClick={handlePrev}
              disabled={currentPage === 1}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-full shadow-sm hover:shadow-md disabled:opacity-40 disabled:shadow-none transition-all"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              <span>Prev</span>
            </button>

            <div className="px-4 py-2 bg-sec-500 text-white rounded-full text-sm font-medium">
              {currentPage} / {lastPage}
            </div>

            <button
              onClick={handleNext}
              disabled={currentPage === lastPage}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-full shadow-sm hover:shadow-md disabled:opacity-40 disabled:shadow-none transition-all"
            >
              <span>Next</span>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
