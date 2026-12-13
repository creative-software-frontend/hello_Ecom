import React, { useEffect, useState } from 'react';
import { FaChevronRight, FaChevronLeft, FaArrowRight } from 'react-icons/fa';
import {
  handleImageError,
  resolveImageUrl,
} from '../../data/catalog';
import { fetchProductCategories } from '../../services/api';
import { useCarousel } from '../../hooks/useCarousel';

const Category = () => {
  const [category, setCategory] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categories = await fetchProductCategories();
        setCategory(Array.isArray(categories) ? categories : []);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategory([]);
      }
    };

    loadCategories();
  }, []);

  const {
    slides,
    currentIndex,
    setCurrentIndex,
    visibleItems,
    maxIndex,
    nextSlide,
    prevSlide,
  } = useCarousel({ items: category, autoSlideMs: 4000, desktopCols: 4 });

  const scrollToProducts = () => {
    const section = document.getElementById('featured-products');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (category.length === 0) return null;

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white py-10 ">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="mb-4 md:mb-0">
            <h2 className="text-3xl font-bold text-text-2-500">
              Shop by Category
            </h2>
            <p className="text-text-4-500 mt-2">
              Discover products by category
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex space-x-2">
              <button
                onClick={prevSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500  transition-colors"
                aria-label="Previous categories"
              >
                <FaChevronLeft />
              </button>
              <button
                onClick={nextSlide}
                className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500 transition-colors"
                aria-label="Next categories"
              >
                <FaChevronRight />
              </button>
            </div>
            <button
              type="button"
              onClick={scrollToProducts}
              className="flex items-center text-text-3-500 font-medium hover:text-primary-500 transition-colors"
            >
              View all categories
              <FaArrowRight className="ml-2" />
            </button>
          </div>
        </div>

        {/* Category Slider */}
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
              {slides.map((cat, idx) => (
                <div
                  key={`${cat.id}-${idx}`}
                  className="flex-shrink-0 px-2 py-2"
                  style={{ flex: `0 0 ${100 / visibleItems}%` }}
                >
                  <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                    <div className="relative overflow-hidden">
                      <img
                        src={resolveImageUrl(cat.image, 'category')}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-40 object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0  bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>

                    <div className="p-4 text-center">
                      <h3 className="font-semibold text-text-2-500 mb-1">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-text-4-500">
                        {cat.products_count ?? cat.products ?? 0} products
                      </p>
                      <button
                        type="button"
                        onClick={scrollToProducts}
                        className="mt-3 text-sm text-text-3-500 font-medium hover:text-primary-500 transition-colors"
                      >
                        Explore now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Navigation Buttons */}
          <div className="flex justify-center mt-6 space-x-4 md:hidden">
            <button
              onClick={prevSlide}
              className="p-3 bg-white rounded-full shadow-md hover:bg-green-100 text-text-2-500 transition-colors"
              aria-label="Previous categories"
            >
              <FaChevronLeft />
            </button>
            <button
              onClick={nextSlide}
              className="p-3 bg-white rounded-full shadow-md hover:bg-green-100 text-text-2-500 transition-colors"
              aria-label="Next categories"
            >
              <FaChevronRight />
            </button>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center mt-3 space-x-2">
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

export default Category;
