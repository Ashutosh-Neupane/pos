import { useEffect, useState } from "react";
import OrderItem from "./OrderItem";

const Order = ({ orders, setOrders, handleSendOrder, setTotal }) => {
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState("flat");

  const hasOrders = orders && orders.length > 0;

  const subtotal = orders.reduce(
    (total, order) => total + order.price * order.quantity,
    0
  );

  const calculatedDiscount =
    discountType === "percent" ? (discount / 100) * subtotal : discount;

  const total = subtotal - calculatedDiscount;

  // Update total in parent component if setTotal is provided
  useEffect(() => {
    const fixedtotal = parseFloat(total.toFixed(2));
    setTotal(fixedtotal);
  }, [total, setTotal]);

  return (
    <section
      id="order"
      className="overflow-hidden col-span-3 p-4 flex flex-col gap-4 bg-white"
    >
      {hasOrders ? (
        <div
          className={`flex flex-col gap-3 ${
            orders.length > 4 ? "max-h-[22rem] overflow-y-auto pr-1" : ""
          }`}
        >
          {orders.map((order, index) => (
            <OrderItem key={index} order={order} setOrders={setOrders} />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 flex flex-col items-center justify-center gap-4 py-16">
          <img
            src="/shopping-cart-icon.svg"
            alt="Empty Cart"
            className="w-16 h-16"
          />
          <p className="text-xl font-medium">Order isn't available.</p>
        </div>
      )}

      {hasOrders && (
        <div className="border border-dotted p-4 rounded-xl flex flex-col gap-3 bg-gray-50">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center text-sm gap-2">
            <label htmlFor="discount" className="font-medium">
              Discount
            </label>
            <div className="flex gap-1 items-center ml-auto">
              <input
                id="discount"
                type="number"
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 border border-gray-300 rounded text-right"
                min="0"
              />
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="px-1 py-1 border border-gray-300 rounded bg-white text-sm"
              >
                <option value="flat">$</option>
                <option value="percent">%</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between text-base font-bold text-black border-t pt-2">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <div className="flex gap-3 mt-3">
            <button
              className="w-1/2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-xl"
              onClick={() => setOrders([])}
            >
              Cancel Order
            </button>
            <button
              className="w-1/2 bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2 px-4 rounded-xl"
              onClick={handleSendOrder}
            >
              Proceed to payment
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Order;
