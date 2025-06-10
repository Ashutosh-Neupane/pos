import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faCirclePlus } from "@fortawesome/free-solid-svg-icons";
import { useState, useRef, useEffect } from "react";
import axios from "axios";

const CustomerSearch = ({ customer, setCustomer }) => {
  const [customers, setCustomers] = useState([]);
  const [inputCustomer, setInputCustomer] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [customerNumber, setCustomerNumber] = useState("");
  const [customerNumber2, setCustomerNumber2] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const containerRef = useRef(null);

  const isValidNumber = (str) => /^[0-9]+$/.test(str.trim());

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await axios.get(
          "https://hg.dndts.net/api/method/customerlist"
        );
        setCustomers(response.data.data);
      } catch (error) {
        console.error("Failed to fetch customers", error);
      }
    };

    fetchCustomers();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsFocused(false);
        setShowAddForm(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const filteredCustomers = isFocused
    ? customers.filter((customer) => {
        const lowerInputStr = (inputCustomer || "").toLowerCase().trim();
        if (lowerInputStr === "") return true;

        let searchableText = customer.name ? customer.name.toLowerCase() : "";
        if (Array.isArray(customer.contact_numbers)) {
          searchableText +=
            " " +
            customer.contact_numbers
              .map((num) => String(num).replace(/\s+/g, ""))
              .join(" ");
        }

        return searchableText.includes(lowerInputStr);
      })
    : [];

  const handleAddClick = () => {
    setShowAddForm(showAddForm ? false : true);
    setIsFocused(false);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();

    if (!newName.trim()) {
      setMessage({ type: "error", text: "Please enter a name." });
      return;
    }

    if (!customerNumber.trim() || !isValidNumber(customerNumber)) {
      setMessage({ type: "error", text: "Please enter a valid phone number 1." });
      return;
    }

    if (customerNumber2.trim() && !isValidNumber(customerNumber2)) {
      setMessage({ type: "error", text: "Phone number 2 must be numeric." });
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
      await axios.post(
        "https://hg.dndts.net/api/method/createcustomer",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const newCustomer = {
        id: Date.now(),
        name: payload.customer_name,
        contact_numbers: [payload.customer_number],
      };
      if (payload.customer_number_2) {
        newCustomer.contact_numbers.push(payload.customer_number_2);
      }

      setCustomers((prev) => [newCustomer, ...prev]);
      setCustomer(newCustomer);
      setMessage({ type: "success", text: "Customer added successfully!" });
    } catch (error) {
      console.error("Failed to add customer", error.response?.data || error.message);
      setMessage({
        type: "error",
        text: error.response?.data.message || "Failed to add customer.",
      });

      const newCustomer = {
        id: Date.now(),
        name: payload.customer_name,
        contact_numbers: [payload.customer_number],
      };
      if (payload.customer_number_2) {
        newCustomer.contact_numbers.push(payload.customer_number_2);
      }
      setCustomers((prev) => [newCustomer, ...prev]);
      setCustomer(newCustomer);
    }

    setNewName("");
    setCustomerNumber("");
    setCustomerNumber2("");
    setShowAddForm(false);
  };

  return (
    <>
      {message.text && (
        <div
          className={`fixed top-5 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-xl z-50 shadow-lg border
            ${message.type === "error"
              ? "bg-red-100 text-red-800 border-red-300"
              : message.type === "success"
              ? "bg-green-100 text-green-800 border-green-300"
              : ""}
          `}
        >
          {message.text}
        </div>
      )}

      {!customer || Object.keys(customer).length === 0 ? (
        <div ref={containerRef} className="relative">
          <label className="flex border border-gray-400 p-2 w-[20rem] m-2 gap-4 items-center focus-within:border-gray-500 rounded-xl">
            <FontAwesomeIcon icon={faSearch} />
            <input
              type="text"
              placeholder="Search customers"
              className="p-0 m-0 font-inherit w-full focus:outline-none"
              onChange={(e) => setInputCustomer(e.target.value)}
              onFocus={() => setIsFocused(true)}
              value={inputCustomer}
            />
            <div
              onClick={handleAddClick}
              className="flex items-center justify-center w-8 h-8 rounded-full text-xl cursor-pointer"
              title="Add new customer"
            >
              <FontAwesomeIcon icon={faCirclePlus} />
            </div>
          </label>

          {showAddForm && (
            <form
              onSubmit={handleAddSubmit}
              className="absolute z-20 bg-white border border-gray-300 rounded p-4 w-[20rem] ml-2 mt-2 shadow"
            >
              <div className="mb-2">
                <label className="block mb-1 font-semibold">Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border border-gray-300 rounded p-1 focus:outline-none"
                  required
                />
              </div>
              <div className="mb-2">
                <label className="block mb-1 font-semibold">Phone Number 1</label>
                <input
                  type="tel"
                  value={customerNumber}
                  onChange={(e) => setCustomerNumber(e.target.value)}
                  className="w-full border border-gray-300 rounded p-1 focus:outline-none"
                  required
                />
              </div>
              <div className="mb-2">
                <label className="block mb-1 font-semibold">Phone Number 2 (Optional)</label>
                <input
                  type="tel"
                  value={customerNumber2}
                  onChange={(e) => setCustomerNumber2(e.target.value)}
                  className="w-full border border-gray-300 rounded p-1 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="bg-gray-600 text-white px-4 py-2 rounded"
              >
                Add Customer
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="ml-2 px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
              >
                Cancel
              </button>
            </form>
          )}

          {isFocused && !showAddForm && (
            <ul className="absolute z-10 bg-white border border-gray-300 rounded w-[20rem] ml-2 mt-1 max-h-60 overflow-y-auto shadow">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <li
                    key={customer.id || customer.name}
                    className="p-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => setCustomer(customer)}
                  >
                    <div className="font-semibold">{customer.name}</div>
                    <div className="text-sm text-gray-600">
                      {Array.isArray(customer.contact_numbers)
                        ? customer.contact_numbers.join(", ")
                        : customer.contact_numbers || "No phone number"}
                    </div>
                  </li>
                ))
              ) : (
                <li className="p-2 text-gray-500">No customers found.</li>
              )}
            </ul>
          )}
        </div>
      ) : (
        <div className="font-bold text-xl p-3">
          {customer.name}
          <span className="cursor-pointer m-3" onClick={() => setCustomer({})}>
            <FontAwesomeIcon className="mx-2" icon={faSearch} />
          </span>
        </div>
      )}
    </>
  );
};

export default CustomerSearch;
