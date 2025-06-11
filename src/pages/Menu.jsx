import { useState, useEffect } from "react";
import axios from "axios";

import Order from "../components/OrderComponents/Order";
import Product from "../components/ProductComponets/Product";
import SearchBar from "../components/ProductComponets/SearchBar";
import CustomerSearch from "../components/Customer";
import PaymentModal from "../components/Payment/Paymentmodal";
import MessageAlert from "../components/MessageAlert";
import Coupons from "../components/Coupons";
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
  const [usedCoupons, setusedCoupons] = useState({});
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [logo,setLogo] = useState("")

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
      axios.get("https://hg.dndts.net/api/method/websiteconfig")
      .then((res) => setLogo(res.data.Data.company_details_url))
      .catch(() =>
        setMessage({ text: "Failed to load products", type: "error" })
      );

  }, []);

  const filteredProducts = inputProduct.trim()
    ? products.filter((product) =>
        product.item_name.toLowerCase().includes(inputProduct.toLowerCase())
      )
    : products;

  useEffect(() => {
    const timeout = setTimeout(() => {
      setMessage({ text: "", type: "" });
    }, 1000);

    return () => clearTimeout(timeout);
  }, [message]);

  return (
    // Reduced overall vertical padding from p-2 md:p-4 to py-2 px-2 md:px-4
    <div className="min-h-screen bg-white text-[#222] py-2 px-2 md:px-4 relative">
      {/* Message Alert - Positioning for all screens */}
      <MessageAlert
        message={message}
        className="fixed top-0 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm md:max-w-md p-2"
      />

      {/* Payment Modal */}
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

      {/* Header Section - Adjusted top padding and reduced bottom margin */}
      {/* Changed `p-2 md:p-0` on header to `py-1 px-2 md:px-0` for less top/bottom padding within the sticky header */}
      {/* Changed `mb-4` to `mb-2 md:mb-4` to reduce spacing below the header on smaller screens */}

      <div className="py-1 px-2 md:px-0  md:mb-4 sticky z-40 top-0 bg-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 w-full">
          {/* Left section: Logo + SearchBar + Coupons */}
          <div className="flex items-center gap-4 w-full flex-wrap sm:flex-nowrap">
            {/* Logo */}
            <img
              src={logo}
              alt="POS Logo"
              className="h-10 w-20 md:h-12 md:w-12 lg:h-20 lg:w-40 flex-shrink-0" // flex-shrink-0 prevents shrinking
            />

            {/* SearchBar */}
            <div className="w-full sm:w-64 flex-grow">
              {" "}
              {/* flex-grow allows it to take available space */}
              <SearchBar
                inputProduct={inputProduct}
                setInputProduct={setInputProduct}
              />
            </div>

            {/* Coupons */}
            <div className="w-full sm:w-52 flex-shrink-0">
              {" "}
              {/* flex-shrink-0 prevents shrinking */}
              <Coupons setusedCoupons={setusedCoupons} usedCoupons={usedCoupons} setMessage={setMessage} />
            </div>

            {/* Customer Search - Moved here to be in the same line */}
            <div className="w-full md:w-auto flex-grow-0   flex-shrink-0">
              {" "}
              {/* Adjusted for inline alignment */}
              <CustomerSearch customer={customer} setCustomer={setCustomer} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Product + Order */}
      <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4">
        {/* Products Section */}
        <div className="lg:col-span-2 overflow-y-auto">
          <Product
            products={filteredProducts}
            orders={orders}
            setOrders={setOrders}
          />
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1 border-t md:border-t-0 md:border-l border-gray-200 pt-4 md:pt-0 md:pl-4">
          <Order
            orders={orders}
            setOrders={setOrders}
            handleSendOrder={handleSendOrder}
            setTotal={setTotal}
            usedCoupons={usedCoupons}
          />
        </div>
      </div>
    </div>
  );
};

export default Menu;
