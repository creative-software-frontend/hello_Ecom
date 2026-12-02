import React, { useEffect, useState } from 'react';
import { FaFire } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import { fetchProducts } from '../../services/api';

const LatestProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const loadLatest = async () => {
      try {
        const { items } = await fetchProducts({ per_page: 12, page: 1 });
        setProducts(Array.isArray(items) ? items : []);
      } catch (error) {
        console.error('Error fetching latest products:', error);
        setProducts([]);
      }
    };
    loadLatest();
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
