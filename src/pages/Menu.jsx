import { useState, useEffect } from "react";
import axios from "axios";
import Order from "../components/OrderComponents/Order";
import Product from "../components/ProductComponets/Product";
import SearchBar from "../components/ProductComponets/SearchBar";
import CustomerSearch from "../components/Customer";
import PaymentModal from "../components/Payment/Paymentmodal";
import MessageAlert from "../components/MessageAlert";
import Coupons from "../components/Coupons";
import { v4 as uuidv4 } from "uuid";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";

const FALLBACK_IMAGE_URL = "https://hg.dndts.net/files/hglogo.png";

const Menu = () => {
  const [products, setProducts] = useState([]);
  const [inputProductName, setInputProductName] = useState("");
  const [inputProductCode, setInputProductCode] = useState("");
  const [customer, setCustomer] = useState({
    name: "Walk In Customer",
    contact_numbers: [],
  });
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [total, setTotal] = useState(0);
  const [usedCoupons, setusedCoupons] = useState({});
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [logo, setLogo] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [showSortDropdown, setShowSortDropdown] = useState(false);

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

    axios
      .get("https://hg.dndts.net/api/method/websiteconfig")
      .then((res) => setLogo(res.data.Data.company_details_url))
      .catch(() => setMessage({ text: "Failed to load logo", type: "error" }));
  }, []);

  const onBarcodeMatch = (product) => {
    console.log(product);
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
          orderId: uuidv4(),
          name: product.item_name,
          price: product.prices?.[0]?.price_list_rate || 0,
          img: product.custom_image_1_link || FALLBACK_IMAGE_URL,
          quantity: 1,
        },
        ...prevOrders,
      ]);
    }
  };

  const handleSort = (key, direction) => {
    setSortConfig({ key, direction });
    setShowSortDropdown(false);
  };

  const getSortedProducts = () => {
    if (!sortConfig.key) return products;

    return [...products].sort((a, b) => {
      if (sortConfig.key === "price") {
        const priceA = a.prices?.[0]?.price_list_rate || 0;
        const priceB = b.prices?.[0]?.price_list_rate || 0;
        return sortConfig.direction === "asc"
          ? priceA - priceB
          : priceB - priceA;
      } else if (sortConfig.key === "name") {
        return sortConfig.direction === "asc"
          ? a.item_name.localeCompare(b.item_name)
          : b.item_name.localeCompare(a.item_name);
      }
      return 0;
    });
  };

  const getSortLabel = () => {
    if (!sortConfig.key) return "Sort by";
    if (sortConfig.key === "name") {
      return sortConfig.direction === "asc" ? "Name (A-Z)" : "Name (Z-A)";
    }
    return sortConfig.direction === "asc"
      ? "Price (Low-High)"
      : "Price (High-Low)";
  };

  const filteredProducts = getSortedProducts().filter((product) => {
    const matchesName = product.item_name
      .toLowerCase()
      .includes(inputProductName.toLowerCase());
    const matchesGroup = product.item_group
      .toLowerCase()
      .includes(inputProductCode.toLowerCase());
    return matchesName && matchesGroup;
  });

  useEffect(() => {
    const timeout = setTimeout(() => {
      setMessage({ text: "", type: "" });
    }, 1000);

    return () => clearTimeout(timeout);
  }, [message]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222]">
      <MessageAlert message={message} />

      {showPaymentMethods && (
        <PaymentModal
          total={total}
          customer={customer}
          orders={orders}
          setShowPaymentMethods={setShowPaymentMethods}
          setOrders={setOrders}
          setMessage={setMessage}
          setCustomer={setCustomer}
        />
      )}

      <div className="sticky top-0 z-40 bg-gradient-to-r from-white to-gray-50 shadow-md px-4 py-2 border-b border-gray-200">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <img
              src={logo}
              alt="POS Logo"
              className="h-12 w-auto object-contain hover:opacity-90 transition-opacity"
            />
            <div className="hidden lg:flex items-center gap-8">
              <SearchBar
                inputProduct={inputProductName}
                setInputProduct={setInputProductName}
                searchBy="Name"
                allItems={products.map((p) => ({
                  item_name: p.item_name,
                  barcode: p.barcode,
                  item_code: p.item_code,
                  price: p.price,
                }))}
                productsFullList={products}
                onBarcodeMatch={onBarcodeMatch}
                className="border-gray-200 hover:border-blue-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100"
              />
              <SearchBar
                inputProduct={inputProductCode}
                setInputProduct={setInputProductCode}
                searchBy="Group"
                allItems={[...new Set(products.map((p) => p.item_group))]}
                className="border-gray-200 hover:border-blue-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 border border-gray-200 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100 min-w-[140px] justify-between"
              >
                <span>{getSortLabel()}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className="text-xs transition-transform duration-200"
                  style={{
                    transform: showSortDropdown
                      ? "rotate(180deg)"
                      : "rotate(0deg)",
                  }}
                />
              </button>
              {showSortDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg border border-gray-200 z-50 transform transition-all duration-200 ease-out">
                  <div className="py-1">
                    <button
                      onClick={() => handleSort("name", "asc")}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-150"
                    >
                      Name (A-Z)
                    </button>
                    <button
                      onClick={() => handleSort("name", "desc")}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-150"
                    >
                      Name (Z-A)
                    </button>
                    <button
                      onClick={() => handleSort("price", "asc")}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-150"
                    >
                      Price (Low-High)
                    </button>
                    <button
                      onClick={() => handleSort("price", "desc")}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-150"
                    >
                      Price (High-Low)
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-4">
              <div className="relative group">
                <Coupons
                  setusedCoupons={setusedCoupons}
                  usedCoupons={usedCoupons}
                  setMessage={setMessage}
                  className="bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 border border-gray-200 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div className="relative group">
                <CustomerSearch
                  customer={customer}
                  setCustomer={setCustomer}
                  className="bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 border border-gray-200 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              className="lg:hidden flex items-center px-3 py-1.5 text-gray-600 hover:text-blue-600 focus:outline-none transition-colors rounded-md hover:bg-blue-50 border border-gray-200 hover:border-blue-300 focus:ring-2 focus:ring-blue-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <svg
                className="fill-current h-5 w-5"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                {mobileMenuOpen ? (
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                ) : (
                  <path d="M0 3h20v2H0V3zm0 6h20v2H0V9zm0 6h20v2H0v-2z" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 space-y-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex flex-col gap-4">
              <SearchBar
                inputProduct={inputProductName}
                setInputProduct={setInputProductName}
                searchBy="Name"
                allItems={products.map((p) => ({
                  item_name: p.item_name,
                  barcode: p.barcode,
                  item_code: p.item_code,
                  price: p.price,
                }))}
                productsFullList={products}
                onBarcodeMatch={onBarcodeMatch}
                className="border-gray-200 hover:border-blue-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100"
              />
              <SearchBar
                inputProduct={inputProductCode}
                setInputProduct={setInputProductCode}
                searchBy="Group"
                allItems={[...new Set(products.map((p) => p.item_group))]}
                className="border-gray-200 hover:border-blue-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100"
              />
            </div>
            <div className="flex flex-col gap-4">
              <Coupons
                setusedCoupons={setusedCoupons}
                usedCoupons={usedCoupons}
                setMessage={setMessage}
                className="bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 border border-gray-200 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <CustomerSearch
                customer={customer}
                setCustomer={setCustomer}
                className="bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 border border-gray-200 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 px-2 md:px-4 py-2 overflow-hidden">
        <div className="grid lg:grid-cols-3 gap-4 h-full">
          <div className="lg:col-span-2 min-h-[calc(100vh-4rem)] overflow-y-auto pr-1">
            <Product
              products={filteredProducts}
              orders={orders}
              setOrders={setOrders}
            />
          </div>

          <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-gray-200 pt-4 lg:pt-6 lg:pl-4 overflow-y-auto">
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
    </div>
  );
};

export default Menu;
