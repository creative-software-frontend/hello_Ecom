import React, { useEffect, useState } from 'react';
import { FaTags } from 'react-icons/fa';
import ProductSliderSection from '../ProductSliderSection/ProductSliderSection';
import {
  PRODUCTS,
  getApiBaseUrl,
} from '../../data/catalog';
import { fetchProducts } from '../../services/api';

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
    const fallbackDiscounts = getTopDiscounted(PRODUCTS);

    const fetchDiscountProducts = async () => {
      const apiBase = getApiBaseUrl();
      if (!apiBase) {
        setProducts(fallbackDiscounts);
        return;
      }

      try {
        const { items } = await fetchProducts({ per_page: 20, page: 1 });
        const discounted = getTopDiscounted(items);
        setProducts(discounted.length > 0 ? discounted : fallbackDiscounts);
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
