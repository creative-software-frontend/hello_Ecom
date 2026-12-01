import React, { useEffect, useState } from 'react';
import { FaFire } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import { PRODUCTS, getApiBaseUrl } from '../../data/catalog';
import { fetchProducts } from '../../services/api';

const LatestProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fallbackLatest = PRODUCTS.filter(item => item.isNew);
    if (!getApiBaseUrl()) {
      setProducts(fallbackLatest);
      return;
    }
    let active = true;

    fetchProducts({ per_page: 12, page: 1 })
      .then(({ items }) => {
        if (!active) return;
        setProducts(items.length > 0 ? items : fallbackLatest);
      })
      .catch(error => {
        console.error(
          'Error fetching latest products, using local catalog:',
          error
        );
        if (active) setProducts(fallbackLatest);
      });

    return () => {
      active = false;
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
