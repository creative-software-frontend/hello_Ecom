import React, { useEffect, useState } from 'react';
import ProductsCard from '../ProductCard/ProductsCard';
import Spinner from '../../Shared/Spinner/Spinner';
import { PRODUCTS } from '../../data/catalog';
import { fetchCategoryProducts, fetchProducts } from '../../services/api';
import { useStore } from '../../Context/StoreContext';

const ITEMS_PER_PAGE = 12;

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [sort, setSort] = useState('');
  const { selectedCategory, setSelectedCategory } = useStore();

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, sort]);

  useEffect(() => {
    let active = true;

    const loadFallbackPage = page => {
      const filtered = selectedCategory
        ? PRODUCTS.filter(
            p =>
              p.category?.toLowerCase() ===
              selectedCategory.name?.toLowerCase()
          )
        : PRODUCTS;
      const totalPages = Math.max(
        1,
        Math.ceil(filtered.length / ITEMS_PER_PAGE)
      );
      const safePage = Math.min(Math.max(1, page), totalPages);
      const start = (safePage - 1) * ITEMS_PER_PAGE;
      setProducts(filtered.slice(start, start + ITEMS_PER_PAGE));
      setCurrentPage(safePage);
      setLastPage(totalPages);
    };

    const load = async () => {
      try {
        setLoading(true);
        const params = {
          page: currentPage,
          per_page: ITEMS_PER_PAGE,
          ...(sort ? { sort } : {}),
        };
        const res = selectedCategory
          ? await fetchCategoryProducts(selectedCategory, params)
          : await fetchProducts(params);

        if (!active) return;

        if (Array.isArray(res.items) && (res.items.length > 0 || selectedCategory)) {
          setProducts(res.items);
          setCurrentPage(Number(res.meta?.current_page) || currentPage);
          setLastPage(Number(res.meta?.last_page) || 1);
        } else {
          loadFallbackPage(currentPage);
        }
      } catch (error) {
        console.error('Error fetching products, using local catalog:', error);
        if (active) loadFallbackPage(currentPage);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [currentPage, selectedCategory, sort]);

  const handleNext = () => {
    if (currentPage < lastPage) setCurrentPage(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  return (
    <div id="featured-products" className="min-h-[400px] bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-text-2-500">
              {selectedCategory ? selectedCategory.name : 'Featured Products'}
            </h2>
            <p className="text-text-3-500 mt-2">
              {selectedCategory
                ? `Showing products in ${selectedCategory.name}`
                : 'Discover our most popular items'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="px-3 py-1.5 text-sm bg-green-100 text-sec-500 rounded-full hover:bg-green-200 transition-colors font-medium"
              >
                Clear filter ×
              </button>
            )}
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:border-green-500"
            >
              <option value="">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Product Grid or Loader */}
        {loading ? (
          <div className="flex justify-center items-center py-10">
            <Spinner color="green" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.length > 0 ? (
              products.map(product => (
                <ProductsCard key={product.id} product={product} />
              ))
            ) : (
              <p className="col-span-full text-center text-gray-500 py-10">
                No products found.
              </p>
            )}
          </div>
        )}

        {/* Pagination */}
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
