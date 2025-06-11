import React, { useEffect, useState } from "react";
import axios from "axios";

const Coupons = ({ setusedCoupons, usedCoupons, setMessage }) => {
  const [coupons, setCoupons] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Determine if a coupon is currently applied for conditional rendering/styling
  const isCouponApplied = !!usedCoupons?.name;

  // Effect to update the global message prop based on error or success messages
  useEffect(() => {
    if (error) {
      setMessage({ text: error, type: "error" });
    } else if (successMessage) {
      setMessage({ text: successMessage, type: "success" });
    } else {
      setMessage({ text: "", type: "" }); // Clear message if neither error nor success
    }
  }, [error, successMessage, setMessage]);

  // Effect to fetch coupons from the API on component mount
  useEffect(() => {
    axios
      .get("https://hg.dndts.net/api/method/promocoupon")
      .then((res) => setCoupons(res.data.data))
      .catch((err) => {
        console.error("Failed to load coupons:", err); // Log the full error for debugging
        setError("Failed to load coupons. Please try again later."); // User-friendly error message
      });
  }, []);

  // Effect to synchronize inputValue with the applied coupon's name
  // This ensures the input field displays the applied coupon's name
  useEffect(() => {
    if (isCouponApplied && inputValue !== usedCoupons.name) {
      setInputValue(usedCoupons.name);
    }
    // Note: We don't clear inputValue here if coupon is removed externally,
    // as handleCheckCoupon or handleRemoveCoupon already manage it.
  }, [usedCoupons, inputValue, isCouponApplied]);

  const handleCheckCoupon = () => {
    const trimmedValue = inputValue.trim();

    // Clear any previous error or success messages when a new check is initiated
    setError(null);
    setSuccessMessage(null);

    // Case 1: Input is empty - This implies the user wants to clear the coupon
    if (!trimmedValue) {
      if (isCouponApplied) {
        // If there was an applied coupon, clear it
        setusedCoupons({});
        setSuccessMessage("Coupon removed successfully!");
      }
      setInputValue(""); // Always clear the input field after an empty submission
      return;
    }

    // Case 2: User clicks check with the same coupon already applied
    // This is treated as a request to remove the coupon
    if (
      isCouponApplied &&
      usedCoupons.name?.toLowerCase() === trimmedValue.toLowerCase()
    ) {
      setusedCoupons({}); // Erase the coupon from state
      setInputValue(""); // Clear the input field
      setSuccessMessage("Coupon removed successfully!");
      return; // Stop further execution
    }

    // Case 3: User enters a new coupon or a different coupon to apply
    const matchedCoupon = coupons.find(
      (c) =>
        c.name?.toLowerCase() === trimmedValue.toLowerCase() ||
        c.code?.toLowerCase() === trimmedValue.toLowerCase()
    );

    if (matchedCoupon) {
      setusedCoupons(matchedCoupon);
      setSuccessMessage(`Coupon "${matchedCoupon.name}" applied successfully!`);
      // Update input to the official coupon name/code for visual confirmation
      setInputValue(matchedCoupon.name);
      console.log("Coupon applied:", matchedCoupon);
    } else {
      setusedCoupons({}); // Clear any previously applied coupon if the new input is invalid
      setError("Coupon not found!");
      setInputValue(""); // Clear the input field when coupon is not found
    }
  };

  // Allows Enter key to trigger the coupon check/apply logic
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Prevent default form submission behavior
      handleCheckCoupon();
    }
  };

  // Function to explicitly remove the coupon via the 'X' button
  const handleRemoveCoupon = () => {
    setInputValue(""); // Clear input to trigger the removal logic in handleCheckCoupon
    handleCheckCoupon(); // Call the main handler, which will now handle the empty input
  };

  return (
    <div className="max-w-xs w-full">
      <label
        // Apply conditional styling based on whether a coupon is applied
        className={`inline-flex items-center border border-gray-300 px-3 py-2 w-full relative
                   hover:border-green-600 shadow-xs shadow-green-600 rounded-xl overflow-hidden
                   ${isCouponApplied ? "bg-green-50 border-green-600 rounded-3xl" : ""}`}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setError(null);
            setSuccessMessage(null);
          }}
          placeholder="Enter coupon code or name"
          // Disable input if a coupon is applied and the input matches the applied coupon's name
          // This allows typing a *different* coupon even when one is applied,
          // but prevents modification of the *applied* coupon's text directly.
          disabled={isCouponApplied && inputValue === usedCoupons.name}
          className="flex-grow pr-10 outline-none border-none bg-transparent text-ellipsis whitespace-nowrap overflow-hidden w-2/3"
          autoComplete="off"
          onKeyDown={handleKeyDown}
          aria-label="Coupon code or name input"
        />

        {isCouponApplied ? (
          // Display the 'X' (remove) button if a coupon is currently applied
          <button
            type="button"
            onClick={handleRemoveCoupon} // Call the dedicated remove handler
            className="absolute right-3 text-green-600 hover:text-green-800 cursor-pointer rounded-4xl focus:outline-none"
            aria-label="Remove applied coupon"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        ) : (
          // Display the 'check' arrow button if no coupon is applied
          <button
            type="button"
            onClick={handleCheckCoupon} // Call the main check handler
            className="absolute right-3 text-gray-600 hover:text-green-600 cursor-pointer focus:outline-none"
            aria-label="Check coupon"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        )}
      </label>
    </div>
  );
};

export default Coupons;
