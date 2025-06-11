import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import PaymentMethod from "./Paymentmethod";

const PaymentModal = ({
  total,
  customer,
  orders,
  setShowPaymentMethods,
  setOrders,
  setMessage,
}) => {
  console.log(total)
  const [selectedMethods, setSelectedMethods] = useState([]);
  const [allowMultiplePayments, setAllowMultiplePayments] = useState(false);
  const inputRefs = useRef({});
  const scrollableSectionRef = useRef(null);

  const allPaymentMethods = [
    { name: "PhonePay", logo: "/logos/fonepay.png" },
    { name: "eSewa", logo: "/logos/esewa.png" },
    { name: "Khalti", logo: "/logos/khalti.png" },
    { name: "Cash", logo: "/logos/cash.webp" },
  ];

  const { totalPaid, remainingBalance } = useMemo(() => {
    const paid = selectedMethods.reduce(
      (sum, method) => sum + Number(method.amount || 0),
      0
    );
    const remaining = total - paid;
    return { totalPaid: paid, remainingBalance: remaining };
  }, [selectedMethods, total]);

  useEffect(() => {
    if (scrollableSectionRef.current) {
      scrollableSectionRef.current.scrollTop =
        scrollableSectionRef.current.scrollHeight;
    }
  }, [selectedMethods]);

  const sendOrderAndHandleResponse = async (paymentDetails) => {
    try {
      // await axios.post("https://your-backend-api.com/api/orders", {
      //   customer,
      //   orders,
      //   paymentDetails: paymentDetails,
      //   totalOrderAmount: total,
      // });

      setMessage({ text: "Order sent successfully!", type: "success" });
      setOrders([]);
      setShowPaymentMethods(false);
      resetModalState();
    } catch (error) {
      console.error("Payment failed:", error);
      setMessage({
        text: "Failed to send order. Please try again.",
        type: "error",
      });
    }
  };

  const resetModalState = () => {
    setSelectedMethods([]);
    setAllowMultiplePayments(false);
  };

  const handleMethodToggle = (methodName) => {
    setSelectedMethods((prevSelected) => {
      const isSelected = prevSelected.some((m) => m.name === methodName);
      const methodInfo = allPaymentMethods.find((m) => m.name === methodName);

      let newSelected;
      if (allowMultiplePayments) {
        if (isSelected) {
          newSelected = prevSelected.filter((m) => m.name !== methodName);
        } else {
          newSelected = [...prevSelected, { ...methodInfo, amount: "" }];
        }
      } else {
        if (isSelected) {
          newSelected = [];
        } else {
          newSelected = [{ ...methodInfo, amount: "" }];
        }
      }

      const updatedMethodsWithAmounts = newSelected.map((method) => {
        if (
          method.name === methodName ||
          (newSelected.length === 1 && !allowMultiplePayments)
        ) {
          const currentPaidBeforePreFill = newSelected
            .filter((m) => m.name !== methodName)
            .reduce((sum, m) => sum + Number(m.amount || 0), 0);
          const currentRemainingBeforePreFill =
            total - currentPaidBeforePreFill;
          return {
            ...method,
            amount: Math.max(0, currentRemainingBeforePreFill).toFixed(2),
          };
        }
        return { ...method, amount: isSelected ? method.amount : "" };
      });

      if (!allowMultiplePayments && updatedMethodsWithAmounts.length > 1) {
        return updatedMethodsWithAmounts.filter((m) => m.name === methodName);
      }

      return updatedMethodsWithAmounts;
    });
  };

  const handleAmountChange = (methodName, value) => {
    setSelectedMethods((prevSelected) => {
      const newSelectedMethods = prevSelected.map((m) =>
        m.name === methodName ? { ...m, amount: value } : m
      );

      if (!allowMultiplePayments) {
        return newSelectedMethods;
      }

      const currentPaid = newSelectedMethods.reduce(
        (sum, method) => sum + Number(method.amount || 0),
        0
      );
      const currentRemaining = total - currentPaid;

      const changedMethodIndex = newSelectedMethods.findIndex(
        (m) => m.name === methodName
      );

      const methodToFillIndex = newSelectedMethods.findIndex(
        (m, index) => index > changedMethodIndex && Number(m.amount) === 0
      );

      if (currentRemaining > 0.01 && methodToFillIndex !== -1) {
        const updatedMethodsForFill = [...newSelectedMethods];
        updatedMethodsForFill[methodToFillIndex] = {
          ...updatedMethodsForFill[methodToFillIndex],
          amount: currentRemaining.toFixed(2),
        };
        return updatedMethodsForFill;
      } else if (currentRemaining < -0.01) {
        const updatedMethodsForOverpay = [...newSelectedMethods];
        for (
          let i = updatedMethodsForOverpay.length - 1;
          i > changedMethodIndex;
          i--
        ) {
          updatedMethodsForOverpay[i] = {
            ...updatedMethodsForOverpay[i],
            amount: "",
          };
        }
        return updatedMethodsForOverpay;
      }

      return newSelectedMethods;
    });
  };

  const handleConfirmPayment = () => {
    if (remainingBalance > 0.01) {
      setMessage({
        text: "Remaining balance must be 0 or less.",
        type: "error",
      });
      return;
    }

    if (totalPaid === 0) {
      setMessage({ text: "Please enter payment amounts.", type: "error" });
      return;
    }

    const finalPaymentDetails = selectedMethods
      .filter((method) => Number(method.amount) > 0)
      .map((method) => ({
        name: method.name,
        amount: Number(method.amount),
      }));

    if (finalPaymentDetails.length === 0) {
      setMessage({ text: "No payment amounts entered.", type: "error" });
      return;
    }

    sendOrderAndHandleResponse(finalPaymentDetails);
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-method-title"
    >
      <div
        className="bg-white rounded-xl p-6 shadow-2xl w-full max-w-4xl mx-4
                   flex flex-col items-center max-h-screen"
      >
        <h2
          id="payment-method-title"
          className="text-2xl font-extrabold text-gray-900 mb-4 text-center flex-shrink-0"
        >
          Select Payment Method(s)
        </h2>

        {/* Scrollable Content Area */}
        <div
          className="flex flex-col items-center w-full flex-grow overflow-y-auto"
          ref={scrollableSectionRef}
        >
          {/* Display Total, Paid, and Remaining - UPDATED LAYOUT */}
          <div className="w-2/3">
            <div className="flex justify-between items-center gap-8">
              {/* Total */}
              <div className="flex items-center font-bold  gap-2">
                <span>Total:</span>
                <span className="text-green-600 text-xl font-bold">
                  ${parseFloat(total).toFixed(2)}
                </span>
              </div>

              {/* Remaining */}
              <div className="flex items-center  font-bold gap-2">
                <span>Remaining:</span>
                <span
                  className={`font-bold ${
                    remainingBalance > 0 ? "text-red-500" : "text-green-600"
                  }`}
                >
                  ${remainingBalance.toFixed(2)}
                </span>
              </div>

              {/* Paid */}
              <div className="flex font-bold items-center gap-2">
                <span>Paid:</span>
                <span className="text-blue-600 font-bold">
                  ${totalPaid.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Available Payment Methods (Toggle selection) */}
          <div className="flex flex-wrap justify-center gap-4 mb-3 w-full flex-shrink-0">
            {allPaymentMethods.map(({ name, logo }) => (
              <PaymentMethod
                key={name}
                name={name}
                logo={logo}
                onClick={() => handleMethodToggle(name)}
                className={`cursor-pointer transition-all duration-200 transform
                            hover:scale-105 focus:scale-105 focus:outline-none focus:ring-4 rounded-lg
                            border border-gray-200 p-2
                            ${
                              selectedMethods.some((m) => m.name === name)
                                ? "ring-2 ring-blue-500 bg-blue-50 shadow-md"
                                : "hover:border-blue-300"
                            }`}
              />
            ))}
          </div>

          {/* Allow Multiple Payments Checkbox */}
          <div className="mb-4 flex items-center justify-center gap-2 flex-shrink-0">
            <input
              type="checkbox"
              id="allowMultiplePayments"
              checked={allowMultiplePayments}
              onChange={(e) => {
                const isChecked = e.target.checked;
                setAllowMultiplePayments(isChecked);

                if (!isChecked) {
                  if (selectedMethods.length > 0) {
                    setSelectedMethods([
                      { ...selectedMethods[0], amount: total.toFixed(2) },
                    ]);
                  } else {
                    setSelectedMethods([]);
                  }
                }
              }}
              className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label
              htmlFor="allowMultiplePayments"
              className="text-lg font-medium text-gray-800 cursor-pointer"
            >
              Allow Multiple Payments
            </label>
          </div>

          {/* Input fields for selected methods */}
          {selectedMethods.length > 0 && (
            <div className="mx-auto p-4 w-full max-w-xs rounded-3xl shadow-lg bg-gray-50 border border-gray-300 mb-4 flex-shrink-0">
              <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
                Enter Amounts:
              </h3>
              {allowMultiplePayments
                ? selectedMethods.map((method) => (
                    <div
                      key={method.name}
                      className="flex items-center gap-3 mb-4 last:mb-0"
                    >
                      <img
                        src={method.logo}
                        alt={method.name}
                        className="h-10 w-10 object-contain flex-shrink-0"
                      />
                      <span className="font-semibold text-gray-800 flex-shrink-0 text-right">
                        {method.name}:
                      </span>
                      <input
                        type="number"
                        placeholder="0.00"
                        className="flex-grow p-2 rounded-lg border border-gray-300
                                         focus:outline-none focus:ring-2 focus:ring-green-400
                                         text-gray-900 font-semibold text-right min-w-0"
                        value={method.amount}
                        onChange={(e) =>
                          handleAmountChange(method.name, e.target.value)
                        }
                        step="0.01"
                        min="0"
                        ref={(el) => (inputRefs.current[method.name] = el)}
                      />
                    </div>
                  ))
                : selectedMethods.length > 0 && (
                    <div
                      key={selectedMethods[0].name}
                      className="flex items-center gap-3 mb-4 last:mb-0"
                    >
                      <img
                        src={selectedMethods[0].logo}
                        alt={selectedMethods[0].name}
                        className="h-10 w-10 object-contain flex-shrink-0"
                      />
                      <span className="font-semibold text-gray-800 flex-shrink-0 text-right">
                        {selectedMethods[0].name}:
                      </span>
                      <input
                        type="number"
                        placeholder="0.00"
                        className="flex-grow p-2 rounded-lg border border-gray-300
                                         focus:outline-none focus:ring-2 focus:ring-green-400
                                         text-gray-900 font-semibold text-right min-w-0"
                        value={selectedMethods[0].amount}
                        onChange={(e) =>
                          handleAmountChange(
                            selectedMethods[0].name,
                            e.target.value
                          )
                        }
                        step="0.01"
                        min="0"
                        ref={(el) =>
                          (inputRefs.current[selectedMethods[0].name] = el)
                        }
                      />
                    </div>
                  )}
            </div>
          )}
        </div>

        {/* Fixed Bottom Area for Buttons */}
        <div className="w-full max-w-xs flex flex-col items-center flex-shrink-0 mt-auto">
          <button
            disabled={
              remainingBalance > 0.01 ||
              selectedMethods.length === 0 ||
              totalPaid === 0
            }
            className={`w-full py-3 rounded-xl text-xl font-bold text-white
                        transition-colors duration-300 ease-in-out
                        ${
                          remainingBalance <= 0.01 &&
                          selectedMethods.length > 0 &&
                          totalPaid > 0
                            ? "bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-400 focus:ring-offset-2"
                            : "bg-gray-300 cursor-not-allowed"
                        }`}
            onClick={handleConfirmPayment}
          >
            Confirm Payment
          </button>

          <button
            onClick={() => {
              setShowPaymentMethods(false);
              resetModalState();
            }}
            className="mt-3 bg-red-500 text-white py-2 px-6 w-full
                       rounded-xl text-lg font-medium hover:bg-red-600
                       transition-all duration-300 hover:scale-105"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
