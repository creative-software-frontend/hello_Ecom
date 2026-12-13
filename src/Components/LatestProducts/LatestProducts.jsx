import React, { useEffect, useState } from 'react';
import { FaFire } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import { fetchProducts, STOCK_UPDATED_EVENT } from '../../services/api';

const LatestProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    const loadLatest = async (forceRefresh = false) => {
      try {
        const { items } = await fetchProducts(
          { per_page: 12, page: 1 },
          { forceRefresh }
        );
        if (!active) return;
        setProducts(Array.isArray(items) ? items : []);
      } catch (error) {
        console.error('Error fetching latest products:', error);
        if (active && !forceRefresh) setProducts([]);
      }
    };
    loadLatest(false);

    const handleStockUpdated = () => {
      loadLatest(true);
    };
    window.addEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    return () => {
      active = false;
      window.removeEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    };
  }, []);

  return (
    <ProductSliderSection
      title="Latest Products"
      subtitle="Just arrived! Check out our newest items"
      icon={<FaFire className="text-xl" />}
      actionLabel="View all products"
      products={products}
      autoSlideMs={4000}
    />
  );
};

export default LatestProducts;
