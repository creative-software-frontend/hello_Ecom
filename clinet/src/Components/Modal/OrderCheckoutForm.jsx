import React, { useEffect, useState } from 'react';
import {
  FaTimes,
  FaPhone,
  FaMapMarkerAlt,
  FaTruck,
  FaTag,
  FaEnvelope,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import {
  BD_DISTRICTS,
  createOrder,
  fetchDeliveryFee,
  validateCoupon,
} from '../../services/api';
import { getApiBaseUrl } from '../../data/catalog';

const OrderCheckoutForm = ({
  title,
  submitLabel = 'অর্ডার করুন',
  subtotal,
  itemsPayload,
  onClose,
  onOrderSuccess,
  headerContent,
}) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    delivery_area: 'Dhaka',
    delivery_address: '',
  });
  const [deliveryInfo, setDeliveryInfo] = useState({
    zone: 'Inside Dhaka',
    fee: 80,
    free_delivery: false,
  });
  const [loadingFee, setLoadingFee] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingFee(true);
    fetchDeliveryFee(formData.delivery_area, subtotal)
      .then(data => {
        if (active && data) setDeliveryInfo(data);
      })
      .catch(() => {
        if (!active) return;
        const fallback =
          formData.delivery_area.toLowerCase() === 'dhaka' ? 80 : 130;
        setDeliveryInfo({
          zone: fallback === 80 ? 'Inside Dhaka' : 'Outside Dhaka',
          fee: fallback,
          free_delivery: false,
        });
      })
      .finally(() => {
        if (active) setLoadingFee(false);
      });
    return () => {
      active = false;
    };
  }, [formData.delivery_area, subtotal]);

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) {
      toast.warning('Please enter a coupon code.');
      return;
    }
    try {
      setValidatingCoupon(true);
      const res = await validateCoupon(code, subtotal);
      const data = res?.data ?? res;
      const discountAmount = Number(
        data?.discount_amount ?? data?.discount ?? 0
      );
      setAppliedCoupon({
        code,
        discount: discountAmount,
        message: res?.message || 'Coupon applied!',
      });
      toast.success(res?.message || 'Coupon applied!');
    } catch (err) {
      setAppliedCoupon(null);
      const msg =
        err?.response?.data?.message || err?.message || 'Invalid coupon code.';
      toast.error(msg);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const deliveryFee = deliveryInfo.free_delivery
    ? 0
    : Number(deliveryInfo.fee ?? 0);
  const discount = Number(appliedCoupon?.discount ?? 0);
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleSubmit = async e => {
    e.preventDefault();
    const {
      customer_name,
      customer_phone,
      customer_email,
      delivery_area,
      delivery_address,
    } = formData;

    if (
      !customer_name.trim() ||
      !customer_phone.trim() ||
      !delivery_address.trim()
    ) {
      toast.warning('সব প্রয়োজনীয় ফিল্ড পূরণ করুন।');
      return;
    }

    if (!/^01\d{9}$/.test(customer_phone.trim())) {
      toast.warning('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)।');
      return;
    }

    if (!itemsPayload || itemsPayload.length === 0) {
      toast.warning('আপনার কার্টে কোনো পণ্য নেই।');
      return;
    }

    const payload = {
      customer_name: customer_name.trim(),
      customer_phone: customer_phone.trim(),
      ...(customer_email.trim()
        ? { customer_email: customer_email.trim() }
        : {}),
      delivery_area,
      delivery_address: delivery_address.trim(),
      items: itemsPayload.map(item => ({
        product_id: Number(item.product_id),
        variant_id: item.variant_id ? Number(item.variant_id) : null,
        qty: Number(item.qty || 1),
      })),
      ...(appliedCoupon?.code ? { coupon_code: appliedCoupon.code } : {}),
      tracking: {
        event_source_url: window.location.href,
      },
    };

    if (!getApiBaseUrl()) {
      const localOrder = {
        order_number: `ORD-${Date.now().toString().slice(-6)}`,
        order_date: new Date().toLocaleString(),
        order_status: 'pending',
        payment_status: 'unpaid',
        ...payload,
        subtotal,
        delivery_charge: deliveryFee,
        total_amount: finalTotal,
        tracking_code: null,
      };
      toast.success(`অর্ডার সফল! মোট: ৳${finalTotal.toFixed(2)}`);
      onOrderSuccess(localOrder, formData, deliveryFee);
      return;
    }

    try {
      setSubmitting(true);
      const res = await createOrder(payload);
      const orderData = res?.data ?? res;
      toast.success(
        res?.message ||
          `অর্ডার সফল! অর্ডার নম্বর: ${orderData?.order_number || ''}`
      );
      onOrderSuccess(orderData, formData, deliveryFee);
    } catch (err) {
      const apiMsg =
        err?.response?.data?.message ||
        (err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(' ')
          : null) ||
        'অর্ডার সাবমিট করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
      toast.error(apiMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl relative max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-primary-500 text-white p-4 rounded-t-lg flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-white hover:text-gray-200"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Item preview / cart list */}
        {headerContent}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-text-2-500 mb-3 flex items-center">
              <FaMapMarkerAlt className="mr-2 text-primary-500" /> ডেলিভারি তথ্য
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  নাম *
                </label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleInputChange}
                  required
                  placeholder="আপনার পুরো নাম"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <FaPhone className="mr-1 text-primary-500" /> মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  name="customer_phone"
                  value={formData.customer_phone}
                  onChange={handleInputChange}
                  required
                  placeholder="01XXXXXXXXX"
                  maxLength={11}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <FaEnvelope className="mr-1 text-primary-500" /> ইমেইল (ঐচ্ছিক)
                </label>
                <input
                  type="email"
                  name="customer_email"
                  value={formData.customer_email}
                  onChange={handleInputChange}
                  placeholder="email@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <FaTruck className="mr-1 text-primary-500" /> জেলা / ডেলিভারি এলাকা *
                </label>
                <select
                  name="delivery_area"
                  value={formData.delivery_area}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:border-green-600"
                >
                  {BD_DISTRICTS.map(dist => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              সম্পূর্ণ ঠিকানা *
            </label>
            <textarea
              name="delivery_address"
              value={formData.delivery_address}
              onChange={handleInputChange}
              required
              rows="2"
              placeholder="বাড়ি নং, রোড নাম, এলাকা"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
            />
          </div>

          {/* Coupon */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              <FaTag className="mr-1 text-primary-500" /> কুপন কোড (যদি থাকে)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={e => setCouponInput(e.target.value)}
                placeholder="e.g. SAVE10"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
              />
              <button
                type="button"
                disabled={validatingCoupon}
                onClick={handleApplyCoupon}
                className="px-4 py-2 bg-sec-500 hover:bg-sec-hover-500 text-white rounded-md text-sm font-medium disabled:opacity-60"
              >
                {validatingCoupon ? 'Checking...' : 'Apply'}
              </button>
            </div>
            {appliedCoupon && (
              <p className="text-xs text-green-600 mt-1">
                ✓ {appliedCoupon.code} applied
                {appliedCoupon.discount > 0
                  ? ` (-৳${appliedCoupon.discount})`
                  : ''}
              </p>
            )}
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
            <h3 className="text-base font-semibold text-gray-800 mb-2">
              অর্ডার সারাংশ
            </h3>
            <div className="flex justify-between">
              <span>পণ্যের মূল্য:</span>
              <span>৳ {subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>কুপন ছাড়:</span>
                <span>- ৳ {discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span>
                ডেলিভারি চার্জ{' '}
                {deliveryInfo?.zone && (
                  <span className="text-xs text-gray-500">
                    ({deliveryInfo.zone})
                  </span>
                )}
                :
              </span>
              <span>
                {loadingFee
                  ? '...'
                  : deliveryFee === 0
                    ? 'Free'
                    : `৳ ${deliveryFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between font-bold text-base border-t pt-2">
              <span>মোট :</span>
              <span className="text-sec-500">৳ {finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2.5 rounded-md font-medium transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-primary-500 hover:bg-sec-hover-500 disabled:opacity-60 text-white py-2.5 rounded-md font-medium transition-colors"
            >
              {submitting ? 'অর্ডার পাঠানো হচ্ছে...' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderCheckoutForm;
