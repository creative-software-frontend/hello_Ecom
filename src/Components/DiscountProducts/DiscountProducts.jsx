import React, { useEffect, useState } from 'react';
import { FaTags } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import { fetchProducts, STOCK_UPDATED_EVENT } from '../../services/api';

const getDiscountPercent = product => {
  if (product?.discount_percent > 0) return Number(product.discount_percent);
  const price = Number(product?.price || 0);
  const salePrice = Number(product?.sale_price ?? product?.discountPrice ?? 0);
  if (!price || !salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
};

const getTopDiscounted = list =>
  list
    .filter(item => getDiscountPercent(item) > 0)
    .sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));

/** Carousel section showcasing products with active price discounts. */
const DiscountProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    const fetchDiscountProducts = async (forceRefresh = false) => {
      try {
        const { items } = await fetchProducts(
          { per_page: 20, page: 1 },
          { forceRefresh }
        );
        if (!active) return;
        setProducts(getTopDiscounted(Array.isArray(items) ? items : []));
      } catch (error) {
        console.error('Error fetching discount products:', error);
        if (active && !forceRefresh) setProducts([]);
      }
    };

    fetchDiscountProducts(false);

    const handleStockUpdated = () => {
      fetchDiscountProducts(true);
    };
    window.addEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    return () => {
      active = false;
      window.removeEventListener(STOCK_UPDATED_EVENT, handleStockUpdated);
    };
  }, []);

  return (
    <ProductSliderSection
      title="Discount Products"
      subtitle="Special offers & hot deals on hello bd bazar products"
      icon={<FaTags className="text-xl" />}
      actionLabel="View all deals"
      products={products}
      autoSlideMs={4500}
    />
  );
};

export default DiscountProducts;
