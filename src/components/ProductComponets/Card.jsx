import React from "react";

const FALLBACK_IMAGE_URL = "https://hg.dndts.net/files/hglogo.png";

const Card = ({ product, setOrders, orders, className = "" }) => {
  const handleClick = () => {
    const existingOrder = orders.find(
      (order) => order.name === product.item_name
    );

    if (existingOrder) {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.name === product.item_name
            ? { ...order, quantity: order.quantity + 1 }
            : order
        )
      );
    } else {
      setOrders((prevOrders) => [
        {
          orderId: Math.random().toString(36).substr(2, 9),
          name: product.item_name,
          price: product.prices?.[0]?.price_list_rate || 0,
          img: product.custom_image_1_link || FALLBACK_IMAGE_URL,
          quantity: 1,
        },
        ...prevOrders,
      ]);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer hover:scale-105 flex flex-col ${className}`}
    >
      {/* Compact Image Container */}
      <div className="h-32 sm:h-36 md:h-40 lg:h-44 bg-gray-50 rounded-t-xl overflow-hidden flex items-center justify-center">
        <img
          src={product.custom_image_1_link || FALLBACK_IMAGE_URL}
          alt={product.item_name}
          className="max-h-full max-w-full object-contain p-3"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = FALLBACK_IMAGE_URL;
          }}
        />
      </div>

      {/* Product Info */}
      <div className="p-3 flex flex-col justify-between flex-grow">
        <h3 className="font-medium text-gray-800 text-sm sm:text-base md:text-[1rem] lg:text-[1.05rem] line-clamp-2 mb-1 leading-tight">
          {product.item_name}
        </h3>
        <p className="text-blue-600 font-semibold text-sm sm:text-base md:text-[1rem] lg:text-[1.05rem]">
          ₹{product.prices?.[0]?.price_list_rate?.toFixed(2) || "0.00"}
        </p>
      </div>
    </div>
  );
};

export default Card;
