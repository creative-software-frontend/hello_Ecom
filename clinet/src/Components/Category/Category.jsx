import React, { useEffect, useState } from 'react';
import { FaChevronRight, FaChevronLeft, FaArrowRight } from 'react-icons/fa';
import {
  CATEGORIES,
  getApiBaseUrl,
  handleImageError,
  resolveImageUrl,
} from '../../data/catalog';
import { fetchProductCategories } from '../../services/api';
import { useStore } from '../../Context/StoreContext';

const Category = () => {
  const hasApi = Boolean(getApiBaseUrl());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [categories, setCategories] = useState(hasApi ? [] : CATEGORIES);
  const [loading, setLoading] = useState(hasApi);
  const [visibleItems, setVisibleItems] = useState(5);
  const { setSelectedCategory } = useStore();

  useEffect(() => {
    if (!hasApi) return;
    let active = true;
    fetchProductCategories()
      .then(list => {
        if (!active) return;
        setCategories(Array.isArray(list) && list.length > 0 ? list : CATEGORIES);
      })
      .catch(error => {
        console.error('Error fetching categories, using local catalog:', error);
        if (active) setCategories(CATEGORIES);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hasApi]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) setVisibleItems(2);
      else if (window.innerWidth < 768) setVisibleItems(3);
      else if (window.innerWidth < 1024) setVisibleItems(4);
      else setVisibleItems(5);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, categories.length - visibleItems);

  useEffect(() => {
    if (currentIndex > maxIndex) setCurrentIndex(maxIndex);
  }, [currentIndex, maxIndex]);

  useEffect(() => {
    if (categories.length <= visibleItems) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev < maxIndex ? prev + 1 : 0));
    }, 3000);
    return () => clearInterval(interval);
  }, [categories.length, visibleItems, maxIndex]);

  const nextSlide = () => {
    setCurrentIndex(prev => (prev < maxIndex ? prev + 1 : 0));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : maxIndex));
  };

  const scrollToProducts = () => {
    const section = document.getElementById('featured-products');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectCategory = cat => {
    setSelectedCategory({
      name: cat.name || cat.title,
      slug: cat.slug || cat.name || cat.title,
    });
    scrollToProducts();
  };

  const handleViewAll = () => {
    setSelectedCategory(null);
    scrollToProducts();
  };

  return (
    <div id="categories-section" className="bg-gradient-to-b from-gray-50 to-white py-10">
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
            {categories.length > visibleItems && (
              <div className="hidden md:flex space-x-2">
                <button
                  onClick={prevSlide}
                  className="p-3 bg-white rounded-full shadow-md hover:bg-hover-500 text-text-3-500 transition-colors"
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
            )}
            <button
              onClick={handleViewAll}
              className="flex items-center text-text-3-500 font-medium hover:text-primary-500 transition-colors"
            >
              View all categories
              <FaArrowRight className="ml-2" />
            </button>
          </div>
        </div>

        {/* Category Slider */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(n => (
              <div
                key={n}
                className="h-56 bg-gray-200 animate-pulse rounded-xl"
              />
            ))}
          </div>
        ) : (
          <div className="relative">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${
                    currentIndex * (100 / visibleItems)
                  }%)`,
                }}
              >
                {categories.map(cat => {
                  const catName = cat.name || cat.title;
                  const count = cat.products_count ?? cat.products;
                  return (
                    <div
                      key={cat.id || catName}
                      className="flex-shrink-0 w-1/2 sm:w-1/2 md:w-1/3 lg:w-1/4 xl:w-1/5 px-2 py-2"
                    >
                      <div
                        onClick={() => handleSelectCategory(cat)}
                        className="cursor-pointer bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
                      >
                        <div className="relative overflow-hidden">
                          <img
                            src={resolveImageUrl(
                              cat.image || cat.cover_image,
                              'category'
                            )}
                            alt={catName}
                            referrerPolicy="no-referrer"
                            onError={handleImageError}
                            className="w-full h-40 object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>

                        <div className="p-4 text-center">
                          <h3 className="font-semibold text-text-2-500 mb-1 truncate">
                            {catName}
                          </h3>
                          {count !== undefined && count !== null && (
                            <p className="text-sm text-text-4-500">
                              {count} {count === 1 ? 'product' : 'products'}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              handleSelectCategory(cat);
                            }}
                            className="mt-3 text-sm text-text-3-500 font-medium hover:text-primary-500 transition-colors"
                          >
                            Explore now
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {categories.length > visibleItems && (
              <>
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

                <div className="flex justify-center mt-3 space-x-2">
                  {Array.from({
                    length: Math.ceil(categories.length / visibleItems),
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
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Category;
