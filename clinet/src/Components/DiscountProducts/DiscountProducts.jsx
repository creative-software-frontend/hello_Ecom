import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaTags } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import {
  PRODUCTS,
  getApiBaseUrl,
  normalizeProduct,
} from '../../data/catalog';

const getDiscountPercent = product => {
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
    const fallbackDiscounts = getTopDiscounted(PRODUCTS);

    const fetchDiscountProducts = async () => {
      const apiBase = getApiBaseUrl();
      if (!apiBase) {
        setProducts(fallbackDiscounts);
        return;
      }

      try {
        const response = await axios.get(`${apiBase}/api/products?page=1`);
        const rawList = response?.data?.data ?? response?.data?.result?.data;
        if (Array.isArray(rawList)) {
          const normalized = rawList.map(normalizeProduct).filter(Boolean);
          const discounted = getTopDiscounted(normalized);
          setProducts(discounted.length > 0 ? discounted : fallbackDiscounts);
        } else {
          setProducts(fallbackDiscounts);
        }
      } catch (error) {
        console.error(
          'Error fetching discount products, using local catalog:',
          error
        );
        setProducts(fallbackDiscounts);
      }
    };

    fetchDiscountProducts();
  }, []);

  return (
    <ProductSliderSection
      title="Discount Products"
      subtitle="Special offers & hot deals on natural products"
      icon={<FaTags className="text-xl" />}
      actionLabel="View all deals"
      products={products}
      autoSlideMs={4500}
    />
  );
};

export default DiscountProducts;
