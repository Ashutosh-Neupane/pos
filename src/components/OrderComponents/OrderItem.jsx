import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleMinus,
  faCirclePlus,
  faTrashAlt,
} from "@fortawesome/free-solid-svg-icons";

const OrderItem = ({ order, setOrders }) => {
  const { orderId: id, name, price, img, quantity } = order;

  const handleQuantityChange = (type) => {
    if (type === "delete") {
      setOrders((prevOrders) =>
        prevOrders.filter((item) => item.orderId !== id)
      );
    } else {
      setOrders((prevOrders) =>
        prevOrders
          .map((item) => {
            if (item.orderId === id) {
              const newQuantity =
                type === "plus" ? item.quantity + 1 : item.quantity - 1;
              return { ...item, quantity: newQuantity };
            }
            return item;
          })
          .filter((item) => item.quantity > 0)
      );
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-2 border border-gray-200 rounded-xl shadow bg-white transition-all duration-200">
      {/* Image */}
      <img
        src={img}
        alt={name}
        className="w-14 h-14 sm:w-12 sm:h-12 object-cover rounded-md border"
      />

      {/* Content */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between flex-1 w-full gap-2 sm:gap-4">
        <div className="flex flex-col sm:flex-1">
          <h3 className="font-medium text-sm text-gray-800">{name}</h3>
          <div className="flex items-center mt-1 gap-1">
            <button
              onClick={() => handleQuantityChange("minus")}
              className="text-gray-600 hover:text-black text-lg cursor-pointer"
              aria-label="Decrease quantity"
            >
              <FontAwesomeIcon icon={faCircleMinus} />
            </button>
            <span className="px-2 py-0.5 text-sm text-center font-medium bg-gray-100 rounded min-w-[28px]">
              {quantity}
            </span>
            <button
              onClick={() => handleQuantityChange("plus")}
              className="text-gray-600 hover:text-black text-lg cursor-pointer"
              aria-label="Increase quantity"
            >
              <FontAwesomeIcon icon={faCirclePlus} />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-end justify-center gap-1">
          <button
            onClick={() => handleQuantityChange("delete")}
            className="text-red-400 hover:text-red-600 text-sm cursor-pointer"
            aria-label="Delete item"
          >
            <FontAwesomeIcon icon={faTrashAlt} />
          </button>
          <div className="text-sm font-semibold text-gray-700">
            ${(price * quantity).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderItem;
