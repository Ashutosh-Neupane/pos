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
    <div className="flex items-center justify-between p-3 border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow bg-white">
      <img
        src={img}
        alt={name}
        className="w-16 h-16 object-cover rounded-md border"
      />

      <div className="flex-1 ml-4 flex flex-col justify-between">
        <h3 className="font-semibold text-base text-gray-800">{name}</h3>

        <div className="flex items-center gap-3 mt-1">
          <button
            onClick={() => handleQuantityChange("minus")}
            className="text-gray-600 hover:text-black text-2xl cursor-pointer"
            aria-label="Decrease quantity"
          >
            <FontAwesomeIcon icon={faCircleMinus} />
          </button>

          <span className="w-8 text-center font-semibold text-base">
            {quantity}
          </span>

          <button
            onClick={() => handleQuantityChange("plus")}
            className="text-gray-600 cursor-pointer hover:text-black text-2xl"
            aria-label="Increase quantity"
          >
            <FontAwesomeIcon icon={faCirclePlus} />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-1">
        <button
          onClick={() => handleQuantityChange("delete")}
          className="text-red-400 hover:text-red-600 cursor-pointer transition-colors duration-200"
          aria-label="Delete item"
        >
          <FontAwesomeIcon icon={faTrashAlt} size="sm" />
        </button>

        <div className="text-sm font-semibold text-gray-700">
          ${(price * quantity).toFixed(2)}
        </div>
      </div>
    </div>
  );
};

export default OrderItem;
