import React from 'react';
import { FaChevronRight, FaChevronLeft } from 'react-icons/fa';
import ProductsCard from '../ProductCard/ProductsCard';
import { useCarousel } from '../../hooks/useCarousel';

/** Reusable horizontal product carousel section with responsive columns and auto-slide. */
const ProductSliderSection = ({
  title,
  subtitle,
  icon,
  actionLabel = 'View all products',
  products = [],
  autoSlideMs = 4000,
}) => {
  const {
    slides,
    currentIndex,
    setCurrentIndex,
    visibleItems,
    maxIndex,
    nextSlide,
    prevSlide,
  } = useCarousel({ items: products, autoSlideMs, desktopCols: 4 });

  const scrollToProducts = () => {
    const section = document.getElementById('featured-products');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="flex items-center mb-4 md:mb-0">
            <div className="bg-text-3-500 text-white p-2 rounded-lg mr-3">
              {icon}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-text-2-500">{title}</h2>
              <p className="text-text-4-500 mt-1">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex space-x-2">
              <button
                onClick={prevSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500 transition-colors"
                aria-label={`Previous ${title}`}
              >
                <FaChevronLeft />
              </button>
              <button
                onClick={nextSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500 transition-colors"
                aria-label={`Next ${title}`}
              >
                <FaChevronRight />
              </button>
            </div>
            <button
              onClick={scrollToProducts}
              className="flex items-center text-text-3-500 font-medium hover:text-primary-500 transition-colors"
            >
              {actionLabel}
              <FaChevronRight className="ml-2" />
            </button>
          </div>
        </div>

        {/* Products Slider */}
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
              aria-label={`Previous ${title}`}
            >
              <FaChevronLeft />
            </button>
            <button
              onClick={nextSlide}
              className="p-3 bg-white rounded-full shadow-md hover:bg-green-100 text-text-2-500 transition-colors"
              aria-label={`Next ${title}`}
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
      </div>
    </div>
  );
};

export default ProductSliderSection;
