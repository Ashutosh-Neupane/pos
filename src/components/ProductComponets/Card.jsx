import { v4 as uuidv4 } from "uuid";

const Card = ({ product, setOrders, orders }) => {
  // Fallback image URL for consistency and reusability
  const FALLBACK_IMAGE_URL =
    "https://placehold.co/400x300/F0F0F0/666666?text=No+Image";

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
          orderId: uuidv4(), // unique order id
          name: product.item_name,
          price: product.prices?.[0]?.price_list_rate || 0,
          img: product.custom_image_1_link || FALLBACK_IMAGE_URL,
          quantity: 1,
        },
        ...prevOrders, // Add new order at the beginning for visibility
      ]);
    }
  };

  return (
    <div
      className="
        bg-white rounded-xl shadow-md overflow-hidden cursor-pointer
        transform transition-transform duration-200 ease-in-out
        hover:scale-103 hover:shadow-lg active:scale-98
        flex flex-col
        h-full relative
      " // Adjusted for better hover/active feedback, full height, and relative positioning
      onClick={handleClick}
    >
      {/* Product Image Container */}
      {/* Reduced height to h-32 (from h-30) for a slightly squarer feel and better image fit,
          and added object-cover for better image fitting within the container. */}
      <div className="w-full h-32 flex items-center justify-center p-2 sm:p-3 bg-gray-50">
        <img
          src={product.custom_image_1_link || FALLBACK_IMAGE_URL}
          alt={product.item_name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = FALLBACK_IMAGE_URL;
          }}
          className="object-contain w-full h-full rounded" // object-contain ensures image isn't cropped
        />
      </div>

      {/* Product Details - positioned at the bottom for consistent layout */}
      <div
        className="
          p-3 sm:p-4 flex flex-col justify-between flex-grow
          text-center
          relative z-10 bg-white
          border-t border-gray-100
        "
      >
        {/* Product Name (title) */}
        {/* Adjusted font size for responsiveness and line clamp for multi-line names */}
        <h6
          className="
            font-semibold text-sm sm:text-base text-gray-800 mb-1
             line-clamp-2 overflow-clip text-ellipsis whitespace-nowrap
          "
          title={product.item_name} // Show full name on hover
        >
          {product.item_name}
        </h6>

        {/* Product Price */}
        {/* Prominent green price, responsive font size */}
        <p className="font-bold text-base sm:text-lg text-green-600 mt-auto">
          ${(product.prices?.[0]?.price_list_rate || 0).toFixed(2)}
        </p>
      </div>

      {/* Optional: Visual feedback for added item (e.g., a small plus icon) */}
      <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        +
      </div>
    </div>
  );
};

export default Card;