import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faCirclePlus,
  faTimes,
  faUserTag, // Added for selected customer icon
} from "@fortawesome/free-solid-svg-icons";
import { useState, useRef, useEffect } from "react";
import axios from "axios";

const CustomerSearch = ({ customer, setCustomer }) => {
  const [customers, setCustomers] = useState([]);
  const [inputCustomer, setInputCustomer] = useState("");
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false); // Controls search modal visibility
  const [showAddForm, setShowAddForm] = useState(false); // Controls add form visibility (within modal)
  const [newName, setNewName] = useState("");
  const [customerNumber, setCustomerNumber] = useState("");
  const [customerNumber2, setCustomerNumber2] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" }); // Local messages for this component
  const searchInputRef = useRef(null); // Ref for the search input
  const inputRefs = useRef({});
  const [allowMultiplePayments, setAllowMultiplePayments] = useState(false);
  const [selectedMethods, setSelectedMethods] = useState([]);
  const [total, setTotal] = useState(0);

  const isValidNumber = (str) => /^[0-9]+$/.test(str.trim());

  // Fetch customers on component mount
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await axios.get(
          "https://hg.dndts.net/api/method/customerlist"
        );
        setCustomers(response.data.data);
      } catch (error) {
        console.error("Failed to fetch customers", error);
        setMessage({ type: "error", text: "Failed to load customers." });
      }
    };
    fetchCustomers();
  }, []);

  // Message timer effect
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Filtered customers based on input (used by search modal)
  const filteredCustomers = inputCustomer.trim()
    ? customers.filter((cust) => {
        const lowerInputStr = inputCustomer.toLowerCase().trim();
        let searchableText = cust.name ? cust.name.toLowerCase() : "";
        if (Array.isArray(cust.contact_numbers)) {
          searchableText +=
            " " +
            cust.contact_numbers.map((num) => String(num).replace(/\s+/g, "")).join(" ");
        }
        return searchableText.includes(lowerInputStr);
      })
    : customers; // Show all customers if search input is empty in the modal

  const handleOpenSearchModal = () => {
    setIsSearchModalOpen(true);
    // Focus the input when modal opens (after it renders)
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  const handleCloseSearchModal = () => {
    setIsSearchModalOpen(false);
    setShowAddForm(false); // Close add form if open
    setInputCustomer(""); // Clear search input
  };

  const handleAddClick = () => {
    setShowAddForm((prev) => !prev);
    setInputCustomer(""); // Clear search input when switching to add form
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();

    if (!newName.trim()) {
      setMessage({ type: "error", text: "Please enter a name." });
      return;
    }

    if (!customerNumber.trim() || !isValidNumber(customerNumber)) {
      setMessage({
        type: "error",
        text: "Please enter a valid primary phone number.",
      });
      return;
    }

    if (customerNumber2.trim() && !isValidNumber(customerNumber2)) {
      setMessage({ type: "error", text: "Secondary phone number must be numeric." });
      return;
    }

    const payload = {
      customer_name: newName.trim(),
      customer_number: Number(customerNumber.trim()),
    };

    if (customerNumber2.trim()) {
      payload.customer_number_2 = Number(customerNumber2.trim());
    }

    try {
      // Simulate API call for now; replace with actual axios.post
      const response = await axios.post(
        "https://hg.dndts.net/api/method/createcustomer",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      // Assuming the API returns the newly created customer object including an 'id'
      const apiNewCustomer = response.data.data || { // Adjust this based on your API response structure
        id: Date.now(), // Fallback ID if API doesn't return one
        name: payload.customer_name,
        contact_numbers: [payload.customer_number],
      };
      if (payload.customer_number_2) {
        apiNewCustomer.contact_numbers.push(payload.customer_number_2);
      }

      setCustomers((prev) => [apiNewCustomer, ...prev]); // Add to local state
      setCustomer(apiNewCustomer); // Select the newly created customer
      setMessage({ type: "success", text: "Customer added successfully!" });
      handleCloseSearchModal(); // Close the modal after successful addition
    } catch (error) {
      console.error(
        "Failed to add customer",
        error.response?.data || error.message
      );
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to add customer.",
      });
    } finally {
      // Clear form fields regardless of success/failure
      setNewName("");
      setCustomerNumber("");
      setCustomerNumber2("");
    }
  };

  const handleAmountChange = (methodName, newValue) => {
    const parsedValue = parseFloat(newValue);
    if (!isNaN(parsedValue)) {
      const updatedMethods = selectedMethods.map((method) =>
        method.name === methodName ? { ...method, amount: parsedValue } : method
      );
      setSelectedMethods(updatedMethods);
      setTotal(updatedMethods.reduce((sum, method) => sum + method.amount, 0));
    }
  };

  return (
    <>
      {/* Local Toast Message (can be merged with global MessageAlert if preferred) */}
      {message.text && (
        <div
          className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 p-4 rounded-lg shadow-lg flex items-center gap-3 transition-all duration-300 ${
            message.type === "error" ? "bg-red-500 text-white" : "bg-blue-400 text-white"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Main Display: Selected Customer OR Search/Add Button */}
      {customer && customer.name && customer.name !== "Walk In Customer" ? ( // Check if a specific customer is selected
        <div
          className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-full px-4 py-2 sm:px-5 sm:py-2.5
                     shadow-md w-full max-w-[300px] sm:max-w-xs md:max-w-sm mx-auto
                     text-blue-800 font-semibold text-sm sm:text-base animate-fade-in
                     cursor-pointer" // Make the selected customer tag clickable
          onClick={handleOpenSearchModal} // Allows changing customer by clicking
        >
          <FontAwesomeIcon icon={faUserTag} className="mr-2 text-blue-600" />
          <span className="truncate flex-grow text-left">{customer.name}</span>
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevent modal from opening when clearing
              setCustomer({ name: "Walk In Customer", contact_numbers: [] });
            }}
            className="ml-3 text-blue-500 hover:text-blue-700 transition-colors duration-200 focus:outline-none flex-shrink-0"
            title="Clear customer selection"
            aria-label="Clear selected customer"
          >
            <FontAwesomeIcon icon={faTimes} className="text-lg sm:text-xl" />
          </button>
        </div>
      ) : (
        // Search/Add Button when no specific customer is selected
        <button
          onClick={handleOpenSearchModal}
          className="flex items-center justify-center bg-white border border-gray-300 rounded-full px-4 py-2 sm:px-5 sm:py-2.5
                     shadow-sm hover:border-blue-400 hover:ring-2 hover:ring-blue-100 transition-all duration-200
                     w-full max-w-[300px] sm:max-w-xs md:max-w-sm mx-auto
                     text-gray-700 text-sm sm:text-base font-medium"
          aria-label="Select or add customer"
        >
          <FontAwesomeIcon icon={faSearch} className="mr-2 text-gray-400" />
          <span className="flex-grow text-center">Select Customer</span>
          <FontAwesomeIcon icon={faCirclePlus} className="ml-2 text-blue-400" />
        </button>
      )}

      {/* Customer Search/Add Modal */}
      {isSearchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div
            className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm md:max-w-md lg:max-w-lg max-h-[90vh] overflow-hidden flex flex-col relative animate-scale-in"
            // Adding relative to parent for absolute positioning of close button
          >
            {/* Close button for the modal */}
            <button
              onClick={handleCloseSearchModal}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 focus:outline-none text-xl p-2"
              aria-label="Close customer search"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>

            {!showAddForm ? (
              // Search Content
              <div className="flex flex-col h-full">
                <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-3 border-gray-100">
                  Search & Select Customer
                </h3>
                <div className="flex items-center border border-gray-300 rounded-full p-2.5 shadow-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-200 bg-white mb-4">
                  <FontAwesomeIcon
                    icon={faSearch}
                    className="text-gray-400 ml-1 mr-2"
                  />
                  <input
                    ref={searchInputRef} // Assign ref here
                    type="text"
                    placeholder="Search by name or number..."
                    className="flex-grow p-0 m-0 text-gray-800 placeholder-gray-400 focus:outline-none bg-transparent text-base"
                    onChange={(e) => setInputCustomer(e.target.value)}
                    value={inputCustomer}
                    aria-label="Search customer input"
                  />
                  {inputCustomer && (
                    <button
                      type="button"
                      className="ml-2 text-gray-500 hover:text-gray-700 focus:outline-none transition-colors duration-200"
                      onClick={() => setInputCustomer("")}
                      aria-label="Clear search input"
                    >
                      <FontAwesomeIcon icon={faTimes} className="text-lg" />
                    </button>
                  )}
                </div>

                <div className="mb-4">
                  <button
                    onClick={handleAddClick}
                    className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-blue-400 text-white font-medium hover:bg-blue-500 transition-colors duration-200 shadow-md text-base"
                  >
                    <FontAwesomeIcon icon={faCirclePlus} className="mr-2" />
                    Add New Customer
                  </button>
                </div>

                {filteredCustomers.length > 0 ? (
                  <ul className="flex-grow overflow-y-auto custom-scrollbar border-t border-gray-100 pt-3">
                    {filteredCustomers.map((custItem) => (
                      <li
                        key={custItem.id || custItem.name}
                        className="p-3.5 cursor-pointer hover:bg-blue-50 transition-colors duration-150 ease-in-out border-b border-gray-100 last:border-b-0 flex items-center"
                        onClick={() => {
                          setCustomer(custItem);
                          handleCloseSearchModal();
                        }}
                      >
                        <div className="flex-grow">
                          <div className="font-semibold text-gray-800 text-lg">
                            {custItem.name}
                          </div>
                          <div className="text-sm text-gray-500 mt-0.5">
                            {Array.isArray(custItem.contact_numbers) &&
                            custItem.contact_numbers.length > 0
                              ? custItem.contact_numbers.join(", ")
                              : "No phone number"}
                          </div>
                        </div>
                        <FontAwesomeIcon
                          icon={faSearch}
                          className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-3"
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-center text-gray-500 py-10">
                    {inputCustomer
                      ? "No customers found matching your search."
                      : "Start typing or click 'Add New Customer'."}
                  </p>
                )}
              </div>
            ) : (
              // Add Customer Form
              <form onSubmit={handleAddSubmit} className="flex flex-col h-full">
                <h3 className="text-xl font-bold text-gray-800 mb-5 border-b pb-3 border-gray-100 flex justify-between items-center">
                  Add New Customer
                </h3>
                <div className="mb-4">
                  <label
                    htmlFor="newName"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Customer Name
                  </label>
                  <input
                    id="newName"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-200"
                    placeholder="Enter customer's full name"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="customerNumber"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Primary Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="customerNumber"
                    type="tel"
                    value={customerNumber}
                    onChange={(e) => setCustomerNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-200"
                    placeholder="e.g., 98XXXXXXXX"
                    required
                  />
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="customerNumber2"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Secondary Phone Number (Optional)
                  </label>
                  <input
                    id="customerNumber2"
                    type="tel"
                    value={customerNumber2}
                    onChange={(e) => setCustomerNumber2(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-200"
                    placeholder="e.g., 98XXXXXXXX"
                  />
                </div>
                <div className="flex justify-end space-x-3 mt-auto"> {/* Added mt-auto to push buttons to bottom */}
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full px-4 py-2 bg-blue-400 text-white hover:bg-blue-500 rounded-md transition-colors"
                  >
                    Add Customer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CustomerSearch;