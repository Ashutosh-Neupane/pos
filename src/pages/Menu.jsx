import { useState, useEffect } from "react";
import axios from "axios";

import Order from "../components/OrderComponents/Order";
import Product from "../components/ProductComponets/Product";
import SearchBar from "../components/ProductComponets/SearchBar";
import CustomerSearch from "../components/Customer";
import PaymentModal from "../components/Payment/Paymentmodal"; // Import the new modal component
import MessageAlert from "../components/MessageAlert"; // Import the new message alert component

const Menu = () => {
  const [products, setProducts] = useState([]);
  const [inputProduct, setInputProduct] = useState("");
  const [customer, setCustomer] = useState({
    name: "Walk In Customer",
    contact_numbers: [],
  });
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [total, setTotal] = useState(0);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);

  const handleSendOrder = () => {
    if (Object.keys(customer).length === 0) {
      setMessage({ text: "Please select a customer", type: "error" });
      return;
    }
    if (orders.length === 0) {
      setMessage({ text: "No orders to send", type: "error" });
      return;
    }
    setShowPaymentMethods(true);
  };

  useEffect(() => {
    axios
      .get("https://hg.dndts.net/api/method/item_list")
      .then((res) => setProducts(res.data.Data))
      .catch(() =>
        setMessage({ text: "Failed to load products", type: "error" })
      );
  }, []);

  const filteredProducts = inputProduct.trim()
    ? products.filter((product) =>
        product.item_name.toLowerCase().includes(inputProduct.toLowerCase())
      )
    : products;

  // Effect to clear messages after a delay
  useEffect(() => {
    const timeout = setTimeout(() => {
      setMessage({ text: "", type: "" });
    }, 3000);

    return () => clearTimeout(timeout); // Clean up on unmount or dependency change
  }, [message]);

  return (
    <div className="overflow-hidden relative">
      {/* Message Alert */}
      <MessageAlert message={message} />

      {/* Payment Method Popup */}
      {showPaymentMethods && (
        <PaymentModal
          total={total}
          customer={customer}
          orders={orders}
          setShowPaymentMethods={setShowPaymentMethods}
          setOrders={setOrders}
          setMessage={setMessage}
        />
      )}

      {/* Main Menu Content */}
      <div className="flex justify-between mt-0 pl-3 pr-3">
        <span className="flex gap-[4rem] align-middle mt-0">
          <img
            src="/POS.svg"
            alt="POS Logo"
            className="p-3 text-center text-xl font-bold"
          />
          <SearchBar
            inputProduct={inputProduct}
            setInputProduct={setInputProduct}
          />
        </span>
        <span className="flex gap-[4rem] p-3 ">
          <CustomerSearch customer={customer} setCustomer={setCustomer} />
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-8 mt-0 overflow-hidden">
        <Product
          products={filteredProducts}
          orders={orders}
          setOrders={setOrders}
        />
        <Order
          orders={orders}
          setOrders={setOrders}
          handleSendOrder={handleSendOrder}
          setTotal={setTotal}
        />
      </div>
    </div>
  );
};

export default Menu;