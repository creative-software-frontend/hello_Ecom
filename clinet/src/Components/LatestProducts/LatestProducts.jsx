import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaFire } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import {
  PRODUCTS,
  getApiBaseUrl,
  normalizeProduct,
} from '../../data/catalog';

const LatestProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fallbackLatest = PRODUCTS.filter(item => item.isNew);
    const fetchProducts = async () => {
      const apiBase = getApiBaseUrl();
      if (!apiBase) {
        setProducts(fallbackLatest);
        return;
      }

      try {
        const response = await axios.get(
          `${apiBase}/api/products/latest-product`
        );
        const latest = response?.data?.result?.data;
        setProducts(
          Array.isArray(latest)
            ? latest.map(normalizeProduct).filter(Boolean)
            : fallbackLatest
        );
      } catch (error) {
        console.error(
          'Error fetching latest products, using local catalog:',
          error
        );
        setProducts(fallbackLatest);
      }
    };
    fetchProducts();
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
