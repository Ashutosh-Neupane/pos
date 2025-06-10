// Card.jsx
import { v4 as uuidv4 } from "uuid";
const Card = ({ product, setOrders, orders }) => {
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
          img:
            product.custom_image_1_link ||
            "https://plus.unsplash.com/premium_photo-1682145730713-34bba6d3d14a?w=600&auto=format&fit=crop&q=60",
          quantity: 1,
        },
        ...prevOrders,
      ]);
    }
  };

  return (
    <div
      className="border border-black w-full  h-[11.59rem] pl-2 shadow-gray-300 shadow-lg transition duration-300 ease-in-out hover:scale-105 text-center align-center flex flex-col rounded-xl   cursor-pointer  overflow-hidden "
      onClick={handleClick}
    >
      <img
        src={
          product.custom_image_1_link ||
          "https://plus.unsplash.com/premium_photo-1682145730713-34bba6d3d14a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8YXBpfGVufDB8fDB8fHww0"
        }
        alt={product.item_name}
        className="object-contain w-full rounded-lg  h-[70%]"
      />
      <h6 className="font-medium whitespace-nowrap overflow-hidden text-ellipsis">
        {product.item_name.split(" ").slice(0, 4).join(" ")}
      </h6>
      <p className="m-0 p-0 font-bold">${product.prices[0].price_list_rate}</p>
    </div>
  );
};
export default Card;
// #EAF0F0;
