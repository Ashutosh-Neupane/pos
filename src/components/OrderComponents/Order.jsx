import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMinus,
  faPlus,
  faTrash,
  faShoppingCart,
  faDollar,
  faPercent,
} from "@fortawesome/free-solid-svg-icons";
import OrderItem from "./OrderItem";

const FALLBACK_IMAGE_URL = "https://hg.dndts.net/files/hglogo.png";

const Order = ({
  orders,
  setOrders,
  handleSendOrder,
  setTotal,
  usedCoupons,
}) => {
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState("flat");
  const [isDiscountInputFocused, setIsDiscountInputFocused] = useState(false);

  const handleClearCart = () => {
    setOrders([]);
  };

  // const handleIncreaseQuantity = (orderId) => {
  //   setOrders((prevOrders) =>
  //     prevOrders.map((order) =>
  //       order.id === orderId
  //         ? { ...order, quantity: (order.quantity || 0) + 1 }
  //         : order
  //     )
  //   );
  // };

  // const handleDecreaseQuantity = (orderId) => {
  //   setOrders((prevOrders) =>
  //     prevOrders.map((order) => {
  //       if (order.id === orderId) {
  //         const newQuantity = Math.max((order.quantity || 0) - 1, 0);
  //         if (newQuantity === 0) {
  //           return null;
  //         }
  //         return { ...order, quantity: newQuantity };
  //       }
  //       return order;
  //     }).filter(Boolean)
  //   );
  // };

  // const handleRemoveItem = (orderId) => {
  //   setOrders((prevOrders) =>
  //     prevOrders.filter((order) => order.id !== orderId)
  //   );
  // };

  // Calculate totals
  const subtotal = orders.reduce(
    (sum, item) => sum + item.price * (item.quantity || 0),
    0
  );

  // Coupon-based discounts
  const couponPercentDiscount = usedCoupons?.percentage_discount || 0;
  const couponFlatDiscount = usedCoupons?.amount_discount || 0;
  const discountFromCouponPercent = (couponPercentDiscount / 100) * subtotal;
  const totalCouponDiscount = discountFromCouponPercent + couponFlatDiscount;

  // Manual discount calculation
  const manualDiscountValue =
    discountType === "percent" ? (discount / 100) * subtotal : discount;

  // Total discount = manual + coupon
  const totalDiscount = totalCouponDiscount + manualDiscountValue;

  const finalTotal = Math.max(subtotal - totalDiscount, 0);

  useEffect(() => {
    setTotal(parseFloat(finalTotal.toFixed(2)));
  }, [finalTotal, setTotal]);

  const handleDiscountInputFocus = () => setIsDiscountInputFocused(true);
  const handleDiscountInputBlur = () => setIsDiscountInputFocused(false);

  // Handler to accept only numbers and '.' in input
  const handleDiscountChange = (e) => {
    // Remove non-numeric and non-dot characters
    const cleaned = e.target.value.replace(/[^\d.]/g, "");

    // Allow only one dot
    const dotCount = (cleaned.match(/\./g) || []).length;
    if (dotCount > 1) return;

    setDiscount(parseFloat(cleaned) || 0);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Main Content Area - Scrollable */}
      <div
        className="flex-1 overflow-y-auto p-4 bg-gray-50"
        style={{
          maxHeight: `calc(100vh - ${
            380 +
            (totalCouponDiscount > 0 ? 20 : 0) +
            (manualDiscountValue > 0 ? 20 : 0)
          }px)`,
        }}
      >
        {/* Order Items List */}
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderItem
              key={order.orderId}
              order={order}
              setOrders={setOrders}
            />
          ))}
        </div>

        {/* Empty State */}
        {orders.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 py-8">
            <FontAwesomeIcon icon={faShoppingCart} className="text-4xl mb-3" />
            <p className="text-lg">Your cart is empty</p>
            <p className="text-sm">Add items to start your order</p>
          </div>
        )}
      </div>

      {/* Footer Section - Fixed at bottom */}
      <div className="bg-white border-t p-3 shadow-md sticky bottom-0">
        <div className="space-y-2">
          {/* Coupon Display */}
          <div className="bg-gray-50 rounded-lg p-2 mb-2 text-center">
            <span
              className={`font-medium ${
                usedCoupons && usedCoupons.name
                  ? "text-green-600"
                  : "text-gray-500"
              } truncate block`}
            >
              {usedCoupons && usedCoupons.name
                ? usedCoupons.name
                : "No Coupon Used"}
            </span>
          </div>

          {/* Subtotal */}
          <div className="flex justify-between items-center pb-2">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium text-gray-800">
              ₹{subtotal.toFixed(2)}
            </span>
          </div>

          {/* Discount Section */}
          <div className="border-t border-gray-100 pt-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex rounded-lg overflow-hidden border border-gray-200">
                <button
                  onClick={() => setDiscountType("flat")}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    discountType === "flat"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  ₹
                </button>
                <button
                  onClick={() => setDiscountType("percent")}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    discountType === "percent"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  %
                </button>
              </div>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={discount}
                  onChange={handleDiscountChange}
                  onFocus={handleDiscountInputFocus}
                  onBlur={handleDiscountInputBlur}
                  placeholder="Add discount"
                  className="w-full text-sm border rounded-lg px-3 py-1.5 pr-8 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
                />
                <FontAwesomeIcon
                  icon={discountType === "flat" ? faDollar : faPercent}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>
          </div>

          {/* Coupon Discount */}
          {totalCouponDiscount > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Coupon Discount:</span>
              <span className="font-medium text-green-600">
                -₹{totalCouponDiscount.toFixed(2)}
              </span>
            </div>
          )}

          {/* Manual Discount */}
          {manualDiscountValue > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Manual Discount:</span>
              <span className="font-medium text-green-600">
                -₹{manualDiscountValue.toFixed(2)}
              </span>
            </div>
          )}

          {/* Total */}
          <div className="flex justify-between items-center text-lg font-semibold border-t border-gray-100 pt-2">
            <span className="text-gray-800">Total:</span>
            <span className="text-blue-600">₹{finalTotal.toFixed(2)}</span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={handleClearCart}
              className="w-full px-3 py-2 hover:cursor-pointer text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium text-sm"
            >
              Clear Cart
            </button>
            <button
              onClick={handleSendOrder}
              className="w-full px-3 py-2 hover:cursor-pointer bg-blue-400 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors text-sm"
            >
              Pay Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Order;
