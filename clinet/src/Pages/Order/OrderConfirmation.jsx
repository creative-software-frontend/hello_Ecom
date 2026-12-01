import React from 'react';
import {
  FaBox,
  FaShippingFast,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaTruck,
  FaHeadset,
  FaShoppingBag,
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { handleImageError, resolveImageUrl } from '../../data/catalog';

const loadSavedOrder = () => {
  try {
    const raw = sessionStorage.getItem('last_placed_order');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const OrderConfirmation = ({ singleItemMode = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || loadSavedOrder() || {};
  const { order, customer, cartItems, product, deliveryCharge } = state;

  if (!order && !customer) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-lg text-gray-600 mb-4">
          কোনো অর্ডার ডাটা পাওয়া যায়নি।
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 bg-sec-500 text-white rounded-lg hover:bg-sec-hover-500 transition-colors"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const orderNumber =
    order?.order_number || `ORD-${Date.now().toString().slice(-6)}`;
  const orderDate = order?.order_date || new Date().toLocaleString();
  const orderStatus = order?.order_status || 'pending';
  const paymentStatus = order?.payment_status || 'unpaid';
  const trackingCode = order?.tracking_code || null;

  const customerName =
    order?.customer_name || customer?.customer_name || customer?.name || '';
  const customerPhone =
    order?.customer_phone || customer?.customer_phone || customer?.mobile || '';
  const customerEmail =
    order?.customer_email || customer?.customer_email || '';
  const deliveryArea =
    order?.delivery_area ||
    customer?.delivery_area ||
    (customer?.deliveryOption === 'inside_dhaka'
      ? 'Inside Dhaka'
      : 'Outside Dhaka');
  const deliveryAddress =
    order?.delivery_address ||
    customer?.delivery_address ||
    customer?.address ||
    '';

  const fallbackList = singleItemMode && product ? [product] : cartItems || [];

  const normalizedItems =
    Array.isArray(order?.items) && order.items.length > 0
      ? order.items.map((apiItem, index) => {
          const localMatch = fallbackList[index] || {};
          return {
            key: `${apiItem.product_id}-${index}`,
            name:
              apiItem.product_name ||
              localMatch.title ||
              localMatch.name ||
              `Product #${apiItem.product_id}`,
            image: localMatch.image || null,
            unitPrice: Number(apiItem.unit_price ?? 0),
            quantity: Number(apiItem.quantity ?? apiItem.qty ?? 1),
            lineTotal: Number(apiItem.line_total ?? 0),
          };
        })
      : fallbackList.map((item, index) => {
          const unitPrice = Number(
            item.sale_price ?? item.discountPrice ?? item.price ?? 0
          );
          const qty = Number(item.quantity ?? 1);
          return {
            key: `${item.id}-${index}`,
            name: `${item.title || item.name}${
              item.variant_name ? ` - ${item.variant_name}` : ''
            }`,
            image: item.image || null,
            unitPrice,
            quantity: qty,
            lineTotal: unitPrice * qty,
          };
        });

  const subtotal = Number(
    order?.subtotal ??
      normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0)
  );
  const delivery = Number(order?.delivery_charge ?? deliveryCharge ?? 0);
  const finalTotal = Number(order?.total_amount ?? subtotal + delivery);

  const handleTrackOrder = () => {
    const params = new URLSearchParams();
    if (orderNumber) params.set('order_number', orderNumber);
    if (customerPhone) params.set('phone', customerPhone);
    navigate(`/track-order?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-green-50 py-8 px-4 font-sans">
      <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-sec-500 mb-3">
            Thank you for your order!
          </h1>
          <p className="text-text-4-500 mb-6">
            Your order has been confirmed and is currently{' '}
            <span className="font-semibold capitalize text-sec-500">
              {orderStatus}
            </span>
            .
          </p>

          {/* Order Steps */}
          <div className="flex justify-center items-center space-x-2 sm:space-x-6">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-hover-500 rounded-full flex items-center justify-center mb-2 shadow-sm">
                <FaBox className="text-sec-500 text-xl" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-sec-500">
                Ordered
              </span>
            </div>

            <div className="h-1 w-8 sm:w-12 bg-sec-500"></div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-hover-500 rounded-full flex items-center justify-center mb-2 shadow-sm">
                <FaShippingFast className="text-sec-500 text-xl" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-sec-500">
                Processing
              </span>
            </div>

            <div className="h-1 w-8 sm:w-12 bg-gray-300"></div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gray-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
                <FaTruck className="text-gray-400 text-xl" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-gray-500">
                Delivery
              </span>
            </div>

            <div className="h-1 w-8 sm:w-12 bg-gray-300"></div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gray-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
                <FaCheckCircle className="text-gray-400 text-xl" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-gray-500">
                Delivered
              </span>
            </div>
          </div>
        </div>

        {/* Order ID and Total */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 p-5 bg-hover-500 rounded-lg border border-green-100">
          <div>
            <h2 className="text-xl font-semibold text-text-2-500 mb-1">
              Order #{orderNumber}
            </h2>
            <p className="text-text-4-500 text-sm">Placed on {orderDate}</p>
            {trackingCode && (
              <p className="text-sm text-sec-500 font-medium mt-1">
                Tracking Code: {trackingCode}
              </p>
            )}
          </div>
          <div className="mt-4 md:mt-0 text-left md:text-right">
            <div className="flex items-baseline md:justify-end">
              <span className="text-text-2-500 font-medium mr-2">Total:</span>
              <span className="text-2xl font-bold text-sec-500">
                ৳ {finalTotal.toFixed(2)}
              </span>
            </div>
            <span className="inline-block mt-1 text-xs font-semibold uppercase px-2 py-0.5 rounded bg-white text-sec-500">
              Payment: {paymentStatus}
            </span>
          </div>
        </div>

        {/* Customer and Order Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-100">
            <h3 className="text-lg font-semibold text-text-2-500 mb-4 flex items-center">
              <FaMapMarkerAlt className="text-sec-500 mr-2" />
              Customer Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-text-4-500 font-medium">Name:</span>
                <span className="text-text-2-500 text-right">
                  {customerName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-text-4-500 font-medium">Phone:</span>
                <span className="text-text-2-500 text-right">
                  {customerPhone}
                </span>
              </div>
              {customerEmail && (
                <div className="flex justify-between gap-4">
                  <span className="text-text-4-500 font-medium">Email:</span>
                  <span className="text-text-2-500 text-right">
                    {customerEmail}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-text-4-500 font-medium">Address:</span>
                <span className="text-text-2-500 text-right">
                  {deliveryAddress}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-5 rounded-lg border border-gray-100">
            <h3 className="text-lg font-semibold text-text-2-500 mb-4 flex items-center">
              <FaShoppingBag className="text-sec-500 mr-2" />
              Order Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-text-4-500 font-medium">
                  Payment Method:
                </span>
                <span className="text-text-2-500 bg-green-200 px-2.5 py-0.5 rounded-xl font-medium">
                  Cash on delivery
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-4-500 font-medium">
                  Delivery Area:
                </span>
                <span className="text-text-2-500">{deliveryArea}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-4-500 font-medium">
                  Delivery Charge:
                </span>
                <span className="text-sec-500 font-semibold">
                  ৳ {delivery.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-text-2-500 mb-4 border-b pb-2">
            Order Items
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-3 px-4 text-left text-text-4-500 font-medium">
                    Image
                  </th>
                  <th className="py-3 px-4 text-left text-text-4-500 font-medium">
                    Name
                  </th>
                  <th className="py-3 px-4 text-left text-text-4-500 font-medium">
                    Price
                  </th>
                  <th className="py-3 px-4 text-left text-text-4-500 font-medium">
                    Quantity
                  </th>
                  <th className="py-3 px-4 text-left text-text-4-500 font-medium">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {normalizedItems.map(item => (
                  <tr
                    key={item.key}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4">
                      <img
                        src={resolveImageUrl(item.image, 'product')}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-16 h-16 object-cover rounded"
                      />
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800">
                      {item.name}
                    </td>
                    <td className="py-3 px-4">৳ {item.unitPrice.toFixed(2)}</td>
                    <td className="py-3 px-4">{item.quantity}</td>
                    <td className="py-3 px-4 font-semibold">
                      ৳ {item.lineTotal.toFixed(2)}
                    </td>
                  </tr>
                ))}

                <tr className="bg-gray-100 font-bold">
                  <td colSpan="4" className="py-3 px-4 text-right">
                    Subtotal
                  </td>
                  <td className="py-3 px-4">৳ {subtotal.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-hover-500 p-6 rounded-lg border border-green-100 mb-8">
          <h3 className="text-lg font-semibold text-text-2-500 mb-4 border-b pb-2">
            Order Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-text-4-500">Subtotal</span>
              <span className="text-text-2-500">৳ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-4-500">Delivery Charge</span>
              <span className="text-text-2-500">৳ {delivery.toFixed(2)}</span>
            </div>
            <hr className="my-4 border-gray-300" />
            <div className="flex justify-between text-lg font-semibold">
              <span className="text-text-2-500">Total Amount</span>
              <span className="text-sec-500">৳ {finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button
            type="button"
            onClick={handleTrackOrder}
            className="flex-1 bg-sec-500 hover:bg-sec-hover-500 text-white py-4 px-6 rounded-lg flex items-center justify-center font-medium shadow-md transition-colors"
          >
            <FaTruck className="mr-3 text-lg" />
            Track Your Order
          </button>
          <Link
            to="/contact"
            className="flex-1 bg-white border border-gray-300 hover:bg-hover-500 text-text-2-500 py-4 px-6 rounded-lg flex items-center justify-center font-medium shadow-sm transition-colors"
          >
            <FaHeadset className="mr-3 text-lg" />
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
