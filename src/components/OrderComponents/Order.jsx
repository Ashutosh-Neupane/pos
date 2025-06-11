import { useEffect, useState } from "react";
import OrderItem from "./OrderItem";

const Order = ({
  orders,
  setOrders,
  handleSendOrder,
  setTotal,
  usedCoupons,
}) => {
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState("flat");

  const hasOrders = orders && orders.length > 0;

  const subtotal = orders.reduce(
    (total, order) => total + order.price * order.quantity,
    0
  );

  const percentDiscount = usedCoupons?.percentage_discount || 0;
  const flatDiscount = usedCoupons?.amount_discount || 0;

  const discountFromPercent = (percentDiscount / 100) * subtotal;
  const totalDiscount = discountFromPercent + flatDiscount;

  const couponActive = percentDiscount > 0 || flatDiscount > 0;

  const calculatedManualDiscount =
    discountType === "percent" ? (discount / 100) * subtotal : discount;

  const finalTotal = couponActive
    ? Math.max(subtotal - totalDiscount, 0)
    : Math.max(subtotal - calculatedManualDiscount, 0);

  useEffect(() => {
    setTotal(parseFloat(finalTotal.toFixed(2)));
  }, [finalTotal, setTotal]);

  return (
    <section id="order" className="col-span-3  max-h-full flex flex-col gap-4">
      {hasOrders ? (
        <div
          className={`flex flex-col gap-3 ${
            orders.length > 3 ? "max-h-[18rem] overflow-y-auto pr-1" : ""
          }`}
        >
          {orders.map((order, index) => (
            <OrderItem key={index} order={order} setOrders={setOrders} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 gap-4 py-20">
          <img
            src="/shopping-cart-icon.svg"
            alt="Empty Cart"
            className="w-16 h-16 opacity-70"
          />
          <p className="text-lg font-semibold">Your cart is empty.</p>
        </div>
      )}

      {hasOrders && (
        <div className="border border-dashed border-gray-300 p-4 rounded-xl flex flex-col gap-4 bg-gray-50">
          {/* Subtotal */}
          <div className="flex justify-between text-sm">
            <span className="font-medium text-gray-700">Subtotal</span>
            <span className="font-semibold text-gray-800">
              ${subtotal.toFixed(2)}
            </span>
          </div>

          {/* Coupon Code Display */}
          <div className="flex justify-between text-sm">
            <span className="font-medium text-gray-700">Coupon</span>
            <input
              id="discountcoupon"
              type="text"
              value={usedCoupons?.name || ""}
              readOnly
              className="w-32 px-3 py-1.5 border block border-gray-300 rounded-md text-sm bg-gray-100 text-gray-600 focus:outline-none cursor-not-allowed"
              placeholder="Coupon code"
            />
          </div>

          {/* Discount Input or Display */}
          <div className="flex justify-between items-center text-sm">
            <label htmlFor="discount" className="font-medium text-gray-700">
              Discount
            </label>
            <div className="flex gap-2 items-center ml-auto">
              <input
                id="discount"
                type="number"
                value={discount}
                disabled={couponActive}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className={`w-20 px-2 py-1 border text-right border-gray-300 rounded-md text-sm ${
                  couponActive
                    ? "bg-gray-100 cursor-not-allowed"
                    : "focus:outline-none focus:ring-2 focus:ring-blue-100"
                }`}
                min="0"
              />
              <select
                value={discountType}
                disabled={couponActive}
                onChange={(e) => setDiscountType(e.target.value)}
                className={`px-4 py-2 border border-gray-300 rounded-full bg-white text-sm shadow-md cursor-pointer appearance-none pr-8
                  bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M2.5%204L6%207.5L9.5%204%22%20stroke%3D%22%236B7280%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.5rem_center]
                  transition-all duration-200 ease-in-out ${
                    couponActive ? "bg-gray-100 cursor-not-allowed" : ""
                  }`}
              >
                <option value="flat">$</option>
                <option value="percent">%</option>
              </select>
            </div>
          </div>

          {/* Discount Breakdown (if coupon is applied) */}
       

          {/* Total */}
          <div className="flex justify-between text-base font-bold text-black border-t border-gray-200 pt-3">
            <span>Total</span>
            <span>${finalTotal.toFixed(2)}</span>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-2">
            <button
              className="w-1/2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
              onClick={() => setOrders([])}
            >
              Cancel
            </button>
            <button
              className="w-1/2 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
              onClick={handleSendOrder}
            >
              Pay Now
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Order;
