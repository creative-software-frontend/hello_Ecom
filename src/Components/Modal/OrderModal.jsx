import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaPhone, FaMapMarkerAlt, FaTruck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  getAvailableStock,
  handleImageError,
  isProductOutOfStock,
  isVariantOutOfStock,
  resolveImageUrl,
} from '../../data/catalog';
import {
  createOrder,
  fetchDeliveryFee,
  fetchProductDetails,
} from '../../services/api';

const OrderModal = ({
  isOpen,
  onClose,
  product,
  selectedVariant = null,
  quantity = 1,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
    deliveryOption: 'inside_dhaka',
  });
  const [deliveryCharge, setDeliveryCharge] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [loadedVariants, setLoadedVariants] = useState([]);
  const [internalVariant, setInternalVariant] = useState(null);
  const [freshProduct, setFreshProduct] = useState(null);
  const [loadingVariants, setLoadingVariants] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen || !product) {
      setLoadedVariants([]);
      setInternalVariant(null);
      setFreshProduct(null);
      setLoadingVariants(false);
      return;
    }

    const existingVariants = Array.isArray(product.variants)
      ? product.variants
      : [];
    setFreshProduct(product);
    if (selectedVariant) {
      setLoadedVariants(existingVariants);
      setInternalVariant(selectedVariant);
    } else if (existingVariants.length > 0) {
      const def =
        existingVariants.find(v => !isVariantOutOfStock(v)) ||
        existingVariants[0];
      setLoadedVariants(existingVariants);
      setInternalVariant(def);
    }

    let active = true;
    setLoadingVariants(true);
    fetchProductDetails(product.slug || product.id, { forceRefresh: true })
      .then(details => {
        if (!active || !details) return;
        setFreshProduct(details);
        const variants = Array.isArray(details.variants)
          ? details.variants
          : [];
        setLoadedVariants(variants);

        if (selectedVariant) {
          const matched = variants.find(
            v => Number(v.id) === Number(selectedVariant.id)
          );
          setInternalVariant(matched || selectedVariant);
        } else {
          const def =
            variants.find(v => !isVariantOutOfStock(v)) ||
            variants[0] ||
            null;
          setInternalVariant(def);
        }
      })
      .catch(() => {
        if (active && !selectedVariant && existingVariants.length === 0) {
          setLoadedVariants([]);
          setInternalVariant(null);
        }
      })
      .finally(() => {
        if (active) setLoadingVariants(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, product, selectedVariant]);

  const effectiveProduct = freshProduct || product;
  const activeVariant =
    internalVariant ||
    (selectedVariant &&
      loadedVariants.find(v => Number(v.id) === Number(selectedVariant.id))) ||
    selectedVariant;
  const qty = Math.max(1, Number(quantity) || 1);
  const outOfStock = effectiveProduct
    ? isProductOutOfStock(effectiveProduct, activeVariant)
    : false;
  const availableStock = effectiveProduct
    ? getAvailableStock(effectiveProduct, activeVariant)
    : null;
  const insufficientStock =
    !outOfStock && availableStock !== null && qty > availableStock;
  const unitPrice = activeVariant
    ? Number(activeVariant.price)
    : Number(effectiveProduct?.sale_price ?? effectiveProduct?.price ?? 0);
  const subtotal = unitPrice * qty;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const district =
      formData.deliveryOption === 'inside_dhaka' ? 'Dhaka' : 'Chattogram';
    fetchDeliveryFee(district, subtotal)
      .then(data => {
        if (!active || !data) return;
        setDeliveryCharge(data.free_delivery ? 0 : Number(data.fee ?? 60));
      })
      .catch(() => {
        if (active) {
          setDeliveryCharge(
            formData.deliveryOption === 'inside_dhaka' ? 60 : 120
          );
        }
      });
    return () => {
      active = false;
    };
  }, [isOpen, formData.deliveryOption, subtotal]);

  if (!isOpen || !product) return null;

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const totalPrice = subtotal + Number(deliveryCharge || 0);

  const handleSubmit = async e => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.mobile.trim() ||
      !formData.address.trim()
    ) {
      toast.warning('সব ফিল্ড পূরণ করুন।');
      return;
    }

    if (!/^\d{11}$/.test(formData.mobile.trim())) {
      toast.warning('মোবাইল নম্বর ১১ ডিজিট হতে হবে।');
      return;
    }

    if (outOfStock) {
      toast.error('দুঃখিত, এই পণ্যটি বর্তমানে স্টক আউট।');
      return;
    }

    if (insufficientStock) {
      toast.warning(`দুঃখিত, এই পণ্যটির মাত্র ${availableStock}টি স্টকে আছে।`);
      return;
    }

    if (
      (effectiveProduct.product_type === 'variant' ||
        loadedVariants.length > 0) &&
      !activeVariant
    ) {
      toast.warning('একটি অপশন নির্বাচন করুন।');
      return;
    }

    const orderProduct = {
      ...effectiveProduct,
      image: activeVariant?.image || effectiveProduct.image,
      sale_price: unitPrice,
      variant_id: activeVariant?.id ?? null,
      variant_name: activeVariant?.name ?? null,
      quantity: qty,
    };

    try {
      setSubmitting(true);
      const deliveryArea =
        formData.deliveryOption === 'inside_dhaka' ? 'Dhaka' : 'Outside Dhaka';
      const res = await createOrder({
        customer_name: formData.name.trim(),
        customer_phone: formData.mobile.trim(),
        delivery_area: deliveryArea,
        delivery_address: formData.address.trim(),
        items: [
          {
            product_id: Number(effectiveProduct.id),
            variant_id: activeVariant?.id ? Number(activeVariant.id) : null,
            qty,
          },
        ],
      });
      const apiOrder = res?.data ?? res;
      toast.success(
        res?.message ||
          `অর্ডার সফল! অর্ডার নম্বর: ${apiOrder?.order_number || ''}`
      );
      onClose();
      navigate('/single-order', {
        state: {
          order: apiOrder,
          customer: formData,
          product: orderProduct,
          deliveryCharge: Number(apiOrder?.delivery_charge ?? deliveryCharge),
          totalPrice: Number(apiOrder?.total_amount ?? totalPrice),
        },
      });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'অর্ডার সাবমিট করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
      toast.error(msg);
      fetchProductDetails(effectiveProduct.slug || effectiveProduct.id, {
        forceRefresh: true,
      })
        .then(details => {
          if (!details) return;
          setFreshProduct(details);
          const variants = Array.isArray(details.variants)
            ? details.variants
            : [];
          setLoadedVariants(variants);
          if (activeVariant) {
            const matched = variants.find(
              v => Number(v.id) === Number(activeVariant.id)
            );
            if (matched) setInternalVariant(matched);
          }
        })
        .catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 backdrop-blur-xs bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-primary-500 text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold">অর্ডার করুন</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-white hover:text-gray-200"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Product Info */}
        <div className="p-5 flex gap-4 border-b">
          <img
            src={resolveImageUrl(
              activeVariant?.image || effectiveProduct.image,
              'product'
            )}
            alt={effectiveProduct.title || effectiveProduct.name}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-20 h-20 object-cover rounded-md"
          />
          <div className="flex-1">
            <h3 className="font-semibold text-text-2-500">
              {effectiveProduct.title || effectiveProduct.name}
              {activeVariant?.name ? ` (${activeVariant.name})` : ''}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-gray-600 text-sm font-medium">{qty}x</p>
              <p className="text-lg font-semibold text-sec-500">
                <span className="text-xl font-bold text-sec-500">৳</span>{' '}
                {unitPrice.toFixed(2)}
              </p>
              {outOfStock && (
                <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded">
                  Stock Out
                </span>
              )}
              {insufficientStock && (
                <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded">
                  মাত্র {availableStock}টি স্টকে আছে
                </span>
              )}
            </div>
            {!selectedVariant && loadingVariants && (
              <p className="text-xs text-gray-500 mt-1">Loading options...</p>
            )}
            {!selectedVariant && loadedVariants.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {loadedVariants.map(variant => {
                  const out = isVariantOutOfStock(variant);
                  const isSelected = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={out}
                      onClick={() => setInternalVariant(variant)}
                      className={`px-2.5 py-1 rounded border text-xs font-medium ${
                        isSelected
                          ? 'border-sec-500 bg-green-50 text-sec-500'
                          : out
                            ? 'border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-sec-500'
                      }`}
                    >
                      {variant.name} (৳{variant.price})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5">
          {/* Customer Info */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-text-2-500 mb-3 flex items-center">
              <FaMapMarkerAlt className="mr-2 text-text-3-500" />
              ডেলিভারি তথ্য
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-2-500 mb-1">
                  নাম *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="আপনার নাম"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-0 "
                />
              </div>
              <div>
                <label className="block text-sm text-text-2-500 mb-1 flex items-center">
                  <FaPhone className="mr-1 text-text-3-500" /> মোবাইল *
                </label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  required
                  placeholder="01XXXXXXXXX"
                  maxLength={11}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-0 "
                />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="mb-6">
            <label className="block text-sm text-text-2-500 mb-1">
              ঠিকানা *
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              required
              rows="2"
              placeholder="বাড়ি নং, রোড নাম, এলাকা"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-0 "
            />
          </div>

          {/* Delivery Option */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-text-2-500 mb-2 flex items-center">
              <FaTruck className="mr-2 text-text-3-500" />
              ডেলিভারি অপশন *
            </h3>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="deliveryOption"
                  value="inside_dhaka"
                  checked={formData.deliveryOption === 'inside_dhaka'}
                  onChange={handleInputChange}
                  className="text-green-500 focus:ring-green-500"
                />
                <span className="ml-2">
                  ঢাকার ভিতরে (৳{' '}
                  {formData.deliveryOption === 'inside_dhaka'
                    ? deliveryCharge
                    : 60}
                  )
                </span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="deliveryOption"
                  value="outside_dhaka"
                  checked={formData.deliveryOption === 'outside_dhaka'}
                  onChange={handleInputChange}
                  className="text-green-500 focus:ring-green-500"
                />
                <span className="ml-2">
                  ঢাকার বাইরে (৳{' '}
                  {formData.deliveryOption === 'outside_dhaka'
                    ? deliveryCharge
                    : 120}
                  )
                </span>
              </label>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="text-lg font-medium text-text-2-500 mb-3">
              অর্ডার সারাংশ
            </h3>
            <div className="flex justify-between mb-2">
              <span>পণ্যের মূল্য:</span>
              <span>৳ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>ডেলিভারি চার্জ:</span>
              <span>৳ {deliveryCharge}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>মোট :</span>
              <span className="text-text-3-500">৳ {totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-md"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={
                submitting || loadingVariants || outOfStock || insufficientStock
              }
              className="flex-1 bg-primary-500 hover:bg-sec-hover-500 disabled:opacity-60 disabled:cursor-not-allowed text-white py-2 rounded-md"
            >
              {submitting
                ? 'অপেক্ষা করুন...'
                : outOfStock
                  ? 'স্টক আউট'
                  : 'অর্ডার করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default OrderModal;
