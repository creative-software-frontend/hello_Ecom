import React, { useEffect, useState } from 'react';
import { FaTimes, FaPhone, FaMapMarkerAlt, FaTrash } from 'react-icons/fa';
import { useCart } from '../../Context/CartContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  getAvailableStock,
  handleImageError,
  isProductOutOfStock,
  isVariantOutOfStock,
  resolveImageUrl,
} from '../../data/catalog';
import { createOrder, fetchDeliveryFee } from '../../services/api';

const CheckoutModal = ({ isOpen, onClose, cartItems }) => {
  const { removeFromCart, updateItemVariant, clearCart, syncCartStock } =
    useCart();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
    deliveryOption: 'inside_dhaka',
  });
  const [deliveryCharge, setDeliveryCharge] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);

  const productTotal = cartItems.reduce((total, item) => {
    const price = Number(
      item.sale_price ?? item.discountPrice ?? item.price ?? 0
    );
    const qty = Number(item.quantity ?? 1);
    return total + price * qty;
  }, 0);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const district =
      formData.deliveryOption === 'inside_dhaka' ? 'Dhaka' : 'Chattogram';
    fetchDeliveryFee(district, productTotal)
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
  }, [isOpen, formData.deliveryOption, productTotal]);

  useEffect(() => {
    if (!isOpen || !cartItems.length) return;
    let active = true;
    setCheckingStock(true);
    syncCartStock()
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingStock(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, cartItems.length, syncCartStock]);

  if (!isOpen) return null;

  const getKey = item =>
    item.cartKey || `${item.id}_${item.variant_id ?? 'default'}`;

  const getItemStockState = item => {
    const out = isProductOutOfStock(item);
    const avail = getAvailableStock(item);
    const overLimit = !out && avail !== null && Number(item.quantity || 1) > avail;
    return { out, avail, overLimit };
  };

  const needsVariantSelection = item => {
    const hasVariants =
      item.product_type === 'variant' ||
      (Array.isArray(item.variants) && item.variants.length > 0);
    return hasVariants && !item.variant_id;
  };

  const hasVariantIssue = cartItems.some(needsVariantSelection);

  const hasStockIssue = cartItems.some(item => {
    const { out, overLimit } = getItemStockState(item);
    return out || overLimit;
  });

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const finalTotal = productTotal + Number(deliveryCharge || 0);

  const handleOrder = async e => {
    e.preventDefault();
    if (!cartItems || cartItems.length === 0) {
      toast.warning('আপনার কার্ট খালি।');
      return;
    }

    const { name, mobile, address, deliveryOption } = formData;

    if (!name.trim() || !mobile.trim() || !address.trim()) {
      toast.warning('সব ফিল্ড পূরণ করুন।');
      return;
    }

    if (!/^\d{11}$/.test(mobile.trim())) {
      toast.warning('মোবাইল নম্বর ১১ ডিজিট হতে হবে।');
      return;
    }

    if (hasVariantIssue) {
      toast.warning(
        'অর্ডার করতে অনুগ্রহ করে প্রতিটি পণ্যের ভ্যারিয়েন্ট নির্বাচন করুন।'
      );
      return;
    }

    if (hasStockIssue) {
      toast.error('কার্টে স্টক আউট পণ্য আছে। অর্ডার করতে সেগুলো Delete করুন।');
      return;
    }

    try {
      setSubmitting(true);
      const syncedItems = await syncCartStock();
      const latestItems = Array.isArray(syncedItems) ? syncedItems : cartItems;
      if (latestItems.some(needsVariantSelection)) {
        toast.warning(
          'অর্ডার করতে অনুগ্রহ করে প্রতিটি পণ্যের ভ্যারিয়েন্ট নির্বাচন করুন।'
        );
        return;
      }
      const stockProblem = latestItems.some(item => {
        const { out, overLimit } = getItemStockState(item);
        return out || overLimit;
      });
      if (stockProblem) {
        toast.error('কার্টে স্টক আউট পণ্য আছে। অর্ডার করতে সেগুলো Delete করুন।');
        return;
      }

      const deliveryArea =
        deliveryOption === 'inside_dhaka' ? 'Dhaka' : 'Outside Dhaka';
      const res = await createOrder({
        customer_name: name.trim(),
        customer_phone: mobile.trim(),
        delivery_area: deliveryArea,
        delivery_address: address.trim(),
        items: latestItems.map(item => ({
          product_id: Number(item.id),
          variant_id: item.variant_id ? Number(item.variant_id) : null,
          qty: Number(item.quantity || 1),
        })),
      });
      const apiOrder = res?.data ?? res;
      toast.success(
        res?.message ||
          `অর্ডার সফল! অর্ডার নম্বর: ${apiOrder?.order_number || ''}`
      );
      clearCart();
      onClose();
      navigate('/checkout-order', {
        state: {
          order: apiOrder,
          customer: formData,
          cartItems: latestItems,
          total: Number(apiOrder?.total_amount ?? finalTotal),
          deliveryCharge: Number(apiOrder?.delivery_charge ?? deliveryCharge),
          productTotal: Number(apiOrder?.subtotal ?? productTotal),
        },
      });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'অর্ডার সাবমিট করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
      toast.error(msg);
      syncCartStock().catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md md:max-w-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-primary-500 text-white p-4 rounded-t-lg relative">
          <h2 className="text-xl font-semibold text-center">
            অর্ডার সম্পূর্ণ করুন
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="max-h-72 overflow-y-auto">
          {cartItems.map(item => {
            const key = getKey(item);
            const { out, avail, overLimit } = getItemStockState(item);
            const missingVariant = needsVariantSelection(item);
            const itemVariants = Array.isArray(item.variants)
              ? item.variants
              : [];
            const activeVariantObj =
              itemVariants.find(
                v => Number(v.id) === Number(item.variant_id)
              ) || null;
            const showVariantPicker = itemVariants.length > 0;

            const optionKeys = Array.from(
              new Set(
                itemVariants.flatMap(v =>
                  v?.options && typeof v.options === 'object'
                    ? Object.keys(v.options)
                    : []
                )
              )
            );
            const hasStructuredOptions = optionKeys.length > 0;
            const currentOptions =
              activeVariantObj?.options &&
              typeof activeVariantObj.options === 'object'
                ? activeVariantObj.options
                : {};

            const handleSelectOption = (optionKey, optionValue) => {
              const desired = { ...currentOptions, [optionKey]: optionValue };
              const exact = itemVariants.find(v =>
                optionKeys.every(
                  k =>
                    desired[k] === undefined ||
                    String(v?.options?.[k]) === String(desired[k])
                )
              );
              if (exact && !isVariantOutOfStock(exact)) {
                updateItemVariant(key, exact);
                return;
              }
              const fallback =
                itemVariants.find(
                  v =>
                    String(v?.options?.[optionKey]) === String(optionValue) &&
                    !isVariantOutOfStock(v)
                ) ||
                exact ||
                itemVariants.find(
                  v => String(v?.options?.[optionKey]) === String(optionValue)
                );
              if (fallback) {
                updateItemVariant(key, fallback);
              }
            };

            return (
              <div
                key={key}
                className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 ${
                  out ? 'bg-red-50/40' : missingVariant ? 'bg-amber-50/40' : ''
                }`}
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 w-14 h-14 bg-gray-200 rounded-md overflow-hidden">
                    <img
                      src={resolveImageUrl(item.image, 'product')}
                      alt={item.title || item.name}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className={`w-full h-full object-cover ${out ? 'opacity-60' : ''}`}
                    />
                  </div>

                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <h5 className="text-sm font-medium text-gray-800 truncate">
                        {item.title || item.name}
                      </h5>
                      {item.variant_name && (
                        <span className="bg-green-50 text-sec-500 border border-green-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                          {item.variant_name}
                        </span>
                      )}
                      {missingVariant && (
                        <span className="bg-amber-100 text-amber-800 text-[11px] font-semibold px-2 py-0.5 rounded">
                          ভ্যারিয়েন্ট নির্বাচন করুন
                        </span>
                      )}
                      {out && (
                        <span className="bg-red-100 text-red-700 text-[11px] font-semibold px-2 py-0.5 rounded">
                          Stock Out
                        </span>
                      )}
                      {overLimit && (
                        <span className="bg-amber-100 text-amber-800 text-[11px] font-semibold px-2 py-0.5 rounded">
                          মাত্র {avail}টি স্টকে আছে
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {item.brand?.name ||
                        item.brand ||
                        item.category?.name ||
                        item.category ||
                        'hello bd bazar Product'}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span>
                        <span className="mr-5">x {item.quantity || 1}</span>৳
                        <span className="ml-0.5">
                          {(
                            (item.sale_price ??
                              item.discountPrice ??
                              item.price ??
                              0) * (item.quantity || 1)
                          ).toFixed(2)}
                        </span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(key)}
                    className="ml-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors duration-150 flex justify-center items-center gap-2"
                    aria-label="Remove item"
                  >
                    <p>Delete </p>
                    <FaTrash size={14} />
                  </button>
                </div>

                {showVariantPicker && (
                  <div className="mt-2.5 ml-17 space-y-2">
                    {hasStructuredOptions ? (
                      optionKeys.map(optionKey => {
                        const values = Array.from(
                          new Set(
                            itemVariants
                              .map(v => v?.options?.[optionKey])
                              .filter(val => val !== undefined && val !== null && val !== '')
                          )
                        );
                        return (
                          <div
                            key={optionKey}
                            className="flex items-center flex-wrap gap-1.5"
                          >
                            <span className="text-xs font-medium text-gray-600 mr-1">
                              {optionKey}:
                            </span>
                            {values.map(val => {
                              const isSelected =
                                String(currentOptions[optionKey]) ===
                                String(val);
                              const matchingVariants = itemVariants.filter(
                                v =>
                                  String(v?.options?.[optionKey]) ===
                                  String(val)
                              );
                              const hasInStock = matchingVariants.some(
                                v => !isVariantOutOfStock(v)
                              );
                              return (
                                <button
                                  key={String(val)}
                                  type="button"
                                  disabled={!hasInStock}
                                  onClick={() =>
                                    handleSelectOption(optionKey, val)
                                  }
                                  className={`px-2.5 py-1 rounded border text-xs font-medium transition-colors ${
                                    isSelected
                                      ? 'border-sec-500 bg-green-50 text-sec-500'
                                      : !hasInStock
                                        ? 'border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                                        : 'border-gray-300 bg-white text-gray-700 hover:border-sec-500'
                                  }`}
                                >
                                  {String(val)}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })
                    ) : (
                      <div>
                        <p className="text-xs text-gray-600 mb-1.5">
                          {missingVariant
                            ? 'একটি অপশন নির্বাচন করুন:'
                            : 'অপশন / সাইজ:'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {itemVariants.map(variant => {
                            const vOut = isVariantOutOfStock(variant);
                            const isSelected =
                              Number(item.variant_id) === Number(variant.id);
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                disabled={vOut}
                                onClick={() => updateItemVariant(key, variant)}
                                className={`px-2.5 py-1 rounded border text-xs font-medium transition-colors ${
                                  isSelected
                                    ? 'border-sec-500 bg-green-50 text-sec-500'
                                    : vOut
                                      ? 'border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                                      : 'border-gray-300 bg-white text-gray-700 hover:border-sec-500'
                                }`}
                              >
                                {variant.name} (৳{variant.price})
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Checkout Form */}
        <form onSubmit={handleOrder} className="p-5">
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-800 mb-3 flex items-center">
              <FaMapMarkerAlt className="mr-2 text-primary-500" /> ডেলিভারি তথ্য
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  নাম *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  placeholder="আপনার পুরো নাম"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1 flex items-center">
                  <FaPhone className="mr-1 text-primary-500" /> মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  placeholder="01XXXXXXXXX"
                  maxLength={11}
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-800 mb-1">
              সম্পূর্ণ ঠিকানা *
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows="2"
              required
              placeholder="বাড়ি নং, রোড নাম, এলাকা"
            />
            <div className="mt-4 flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="deliveryOption"
                  value="inside_dhaka"
                  checked={formData.deliveryOption === 'inside_dhaka'}
                  onChange={handleInputChange}
                  className="text-primary-500 focus:ring-purple-500"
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
                  className="text-primary-500 focus:ring-purple-500"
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
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              অর্ডার সারাংশ
            </h3>
            <div className="flex justify-between mb-2">
              <span>পণ্যের মূল্য:</span>
              <span>৳ {productTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>ডেলিভারি চার্জ:</span>
              <span>৳ {deliveryCharge}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>মোট :</span>
              <span>৳ {finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {hasVariantIssue && (
            <div className="mb-4 p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium">
              অর্ডার করতে অনুগ্রহ করে উপরে পণ্যের ভ্যারিয়েন্ট (সাইজ/কালার) নির্বাচন করুন।
            </div>
          )}

          {hasStockIssue && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              কার্টে স্টক আউট বা স্টকের চেয়ে বেশি পণ্য আছে। অর্ডার করতে অনুগ্রহ করে সেগুলো Delete করুন।
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2.5 rounded-md font-medium transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={
                submitting ||
                checkingStock ||
                cartItems.length === 0 ||
                hasVariantIssue ||
                hasStockIssue
              }
              className="flex-1 bg-primary-500 hover:bg-sec-hover-500 disabled:opacity-60 disabled:cursor-not-allowed text-white py-2.5 rounded-md font-medium transition-colors"
            >
              {submitting
                ? 'অপেক্ষা করুন...'
                : checkingStock
                  ? 'স্টক যাচাই হচ্ছে...'
                  : 'অর্ডার করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutModal;
