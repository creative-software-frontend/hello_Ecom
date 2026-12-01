import React, { useEffect, useState } from 'react';
import { FaTimes, FaPhone, FaMapMarkerAlt, FaTruck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  getApiBaseUrl,
  handleImageError,
  resolveImageUrl,
} from '../../data/catalog';
import { createOrder, fetchDeliveryFee } from '../../services/api';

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

  const navigate = useNavigate();

  const qty = Math.max(1, Number(quantity) || 1);
  const unitPrice = selectedVariant
    ? Number(selectedVariant.price)
    : Number(product?.sale_price ?? product?.price ?? 0);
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

    const orderProduct = {
      ...product,
      image: selectedVariant?.image || product.image,
      sale_price: unitPrice,
      variant_id: selectedVariant?.id ?? null,
      variant_name: selectedVariant?.name ?? null,
      quantity: qty,
    };

    if (!getApiBaseUrl()) {
      const orderData = {
        customer: formData,
        product: orderProduct,
        deliveryCharge,
        totalPrice,
      };
      toast.success(`অর্ডার সফল! মোট: ৳${totalPrice.toFixed(2)}`);
      onClose();
      navigate('/single-order', { state: orderData });
      return;
    }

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
            product_id: Number(product.id),
            variant_id: selectedVariant?.id ? Number(selectedVariant.id) : null,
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
    } finally {
      setSubmitting(false);
    }
  };

  return (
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
              selectedVariant?.image || product.image,
              'product'
            )}
            alt={product.title || product.name}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-20 h-20 object-cover rounded-md"
          />
          <div>
            <h3 className="font-semibold text-text-2-500">
              {product.title || product.name}
              {selectedVariant?.name ? ` (${selectedVariant.name})` : ''}
            </h3>
            <div className="flex items-center gap-2">
              <p className="text-gray-600 text-sm font-medium">{qty}x</p>
              <p className="text-lg font-semibold text-sec-500">
                <span className="text-xl font-bold text-primary">৳</span>{' '}
                {unitPrice.toFixed(2)}
              </p>
            </div>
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
                  className="text-green-500 focus:ring-main-500"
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
              disabled={submitting}
              className="flex-1 bg-primary-500 hover:bg-sec-hover-500 disabled:opacity-60 text-white py-2 rounded-md"
            >
              {submitting ? 'অপেক্ষা করুন...' : 'অর্ডার করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderModal;
