import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FaSearch,
  FaBox,
  FaShippingFast,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { trackOrder } from '../../services/api';

const STATUS_STEPS = ['pending', 'processing', 'shipped', 'delivered'];

const TrackOrder = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get('order_number') || ''
  );
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const runTrack = useCallback(async (ordNum, ph) => {
    const cleanOrd = ordNum.trim();
    const cleanPhone = ph.trim();
    if (!cleanOrd || !cleanPhone) return;

    try {
      setLoading(true);
      setErrorMsg('');
      const res = await trackOrder(cleanOrd, cleanPhone);
      setOrderData(res?.data ?? null);
      if (!res?.data) {
        setErrorMsg('Order not found.');
      }
    } catch (err) {
      setOrderData(null);
      const msg =
        err?.response?.data?.message ||
        'Order not found or phone number did not match.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const qOrd = searchParams.get('order_number');
    const qPhone = searchParams.get('phone');
    if (qOrd && qPhone) {
      runTrack(qOrd, qPhone);
    }
  }, [searchParams, runTrack]);

  const handleSubmit = e => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      toast.warning('Please enter both order number and phone number.');
      return;
    }
    setSearchParams({
      order_number: orderNumber.trim(),
      phone: phone.trim(),
    });
    runTrack(orderNumber, phone);
  };

  const currentStatus = String(orderData?.order_status || 'pending').toLowerCase();
  const stepIndex = STATUS_STEPS.indexOf(currentStatus);
  const activeStep = stepIndex >= 0 ? stepIndex : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-text-2-500 mb-2">
            Track Your Order
          </h1>
          <p className="text-text-4-500 mb-6 text-sm">
            Enter your order number and mobile number used during checkout to see
            live status updates.
          </p>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <input
              type="text"
              value={orderNumber}
              onChange={e => setOrderNumber(e.target.value)}
              placeholder="Order Number (e.g. PZ-261130-2490)"
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-green-600"
              required
            />
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Phone (e.g. 01712345678)"
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-green-600"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-sec-500 hover:bg-sec-hover-500 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <FaSearch />
              {loading ? 'Searching...' : 'Track Order'}
            </button>
          </form>

          {errorMsg && (
            <p className="mt-4 text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
              {errorMsg}
            </p>
          )}
        </div>

        {orderData && (
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-3">
              <div>
                <h2 className="text-xl font-bold text-text-2-500">
                  Order #{orderData.order_number}
                </h2>
                <p className="text-sm text-gray-500">
                  Placed on {orderData.order_date}
                </p>
                {orderData.tracking_code && (
                  <p className="text-sm font-medium text-sec-500 mt-1">
                    Courier Tracking Code: {orderData.tracking_code}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase bg-green-100 text-sec-500">
                  Status: {orderData.order_status}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase bg-gray-100 text-gray-700">
                  Payment: {orderData.payment_status}
                </span>
              </div>
            </div>

            {currentStatus === 'cancelled' ? (
              <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-lg">
                <FaTimesCircle className="text-2xl" />
                <span className="font-medium">This order was cancelled.</span>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center py-2">
                {[
                  { label: 'Pending', icon: FaBox },
                  { label: 'Processing', icon: FaShippingFast },
                  { label: 'Shipped', icon: FaTruck },
                  { label: 'Delivered', icon: FaCheckCircle },
                ].map((step, idx) => {
                  const Icon = step.icon;
                  const done = idx <= activeStep;
                  return (
                    <div key={step.label} className="flex flex-col items-center">
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center mb-1.5 ${
                          done
                            ? 'bg-hover-500 text-sec-500'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Icon />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          done ? 'text-sec-500' : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg text-sm">
              <div>
                <p className="text-gray-500">Customer</p>
                <p className="font-semibold text-gray-800">
                  {orderData.customer_name}
                </p>
                <p className="text-gray-600">{orderData.customer_phone}</p>
              </div>
              <div>
                <p className="text-gray-500">Delivery Address</p>
                <p className="font-semibold text-gray-800">
                  {orderData.delivery_area}
                </p>
                <p className="text-gray-600">{orderData.delivery_address}</p>
              </div>
            </div>

            {Array.isArray(orderData.items) && orderData.items.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">Items</h3>
                <div className="border rounded-lg divide-y">
                  {orderData.items.map((item, idx) => (
                    <div
                      key={`${item.product_id}-${idx}`}
                      className="flex justify-between items-center p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity} × ৳{item.unit_price}
                        </p>
                      </div>
                      <span className="font-semibold text-gray-800">
                        ৳ {Number(item.line_total).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-4 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>৳ {Number(orderData.subtotal || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Charge</span>
                <span>
                  ৳ {Number(orderData.delivery_charge || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t">
                <span>Total Amount</span>
                <span className="text-sec-500">
                  ৳ {Number(orderData.total_amount || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
