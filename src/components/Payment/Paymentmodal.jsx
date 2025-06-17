import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes } from "@fortawesome/free-solid-svg-icons";

const PaymentModal = ({
  total,
  customer,
  orders,
  setShowPaymentMethods,
  setOrders,
  setMessage,
  setCustomer,
}) => {
  const [selectedMethods, setSelectedMethods] = useState([]);
  const [allowMultiplePayments, setAllowMultiplePayments] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const pollingRef = useRef(null);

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
    return () => clearInterval(pollingRef.current);
  }, []);

  const sendOrderAndHandleResponse = async (paymentDetails) => {
    setPaymentStatus("pending");
    setQrCodeUrl("");
    setMessage({ text: "Initiating payment...", type: "info" });

    try {
      const response = await axios.post("http://localhost:4000/api/orders", {
        customer,
        orders,
        paymentDetails,
        totalOrderAmount: total,
      });

      if (!response.data || !response.data.orderId) {
        setPaymentStatus("failed");
        setMessage({ text: "Invalid response from server.", type: "error" });
        return;
      }

      const { orderId, qrCodeUrl } = response.data;

      if (qrCodeUrl) {
        setQrCodeUrl(qrCodeUrl);
        setMessage({ text: "Scan QR to complete payment.", type: "info" });
      } else {
        setMessage({ text: "Waiting for payment confirmation...", type: "info" });
      }

      clearInterval(pollingRef.current);

      pollingRef.current = setInterval(async () => {
        try {
          const poll = await axios.get(
            `http://localhost:4000/api/orders/${orderId}/status`
          );

          if (poll.data.status === "success") {
            clearInterval(pollingRef.current);
            setCustomer({ name: "Walk In Customer", contact_numbers: [] });
            setOrders([]);
            setQrCodeUrl("");
            setPaymentStatus("success");
            setMessage({ text: "Payment successful!", type: "success" });
            setShowPaymentMethods(false);
          } else if (poll.data.status === "failed") {
            clearInterval(pollingRef.current);
            setQrCodeUrl("");
            setPaymentStatus("failed");
            setMessage({
              text: "Payment failed. Please try again.",
              type: "error",
            });
          }
        } catch (err) {
          console.error("Polling error", err);
          clearInterval(pollingRef.current);
          setQrCodeUrl("");
          setPaymentStatus("failed");
          setMessage({
            text: "Polling error, payment status unknown.",
            type: "error",
          });
        }
      }, 3000);

      setTimeout(() => {
        if (paymentStatus !== "success") {
          clearInterval(pollingRef.current);
          setMessage({ text: "Payment timed out. Please try again.", type: "error" });
          if (paymentStatus === "pending") {
            setQrCodeUrl("");
            setPaymentStatus("failed");
          }
        }
      }, 2 * 60 * 1000);
    } catch (error) {
      console.error("Order send error", error);
      clearInterval(pollingRef.current);
      setQrCodeUrl("");
      setPaymentStatus("failed");
      setMessage({
        text: error.response?.data?.error || "Failed to initiate payment.",
        type: "error",
      });
      return;
    }
  };

  const resetModalState = () => {
    clearInterval(pollingRef.current);
    setSelectedMethods([]);
    setAllowMultiplePayments(false);
    setQrCodeUrl("");
    setPaymentStatus("");
    setMessage({ text: "", type: "" });
  };

  const handleModalClose = () => {
    if (qrCodeUrl || paymentStatus === "pending") {
      setMessage({ text: "Payment interrupted.", type: "warning" });
    }
    resetModalState();
    setShowPaymentMethods(false);
  };

  const handleMethodToggle = (methodName) => {
    const isSelected = selectedMethods.some((m) => m.name === methodName);
    const methodInfo = allPaymentMethods.find((m) => m.name === methodName);

    if (allowMultiplePayments) {
      setSelectedMethods((prev) =>
        isSelected
          ? prev.filter((m) => m.name !== methodName)
          : [...prev, { ...methodInfo, amount: "0" }]
      );
    } else {
      setSelectedMethods(
        isSelected ? [] : [{ ...methodInfo, amount: total.toFixed(2) }]
      );
    }
  };

  const handleAmountChange = (methodName, value) => {
    if (isNaN(value)) return;
    setSelectedMethods((prev) =>
      prev.map((m) => (m.name === methodName ? { ...m, amount: value } : m))
    );
  };

  const handleConfirmPayment = () => {
    if (remainingBalance > 0.01) {
      setMessage({ text: "Remaining balance must be 0.", type: "error" });
      return;
    }

    const paymentDetails = selectedMethods
      .filter((m) => Number(m.amount) > 0)
      .map((m) => ({ name: m.name, amount: Number(m.amount) }));

    if (paymentDetails.length === 0) {
      setMessage({ text: "Enter valid payment amount.", type: "error" });
      return;
    }

    sendOrderAndHandleResponse(paymentDetails);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Payment</h2>
          <button onClick={handleModalClose}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {qrCodeUrl && paymentStatus === "pending" ? (
          <div className="mt-4 text-center">
            <h3 className="font-medium mb-2">Scan QR to Pay</h3>
            <img
              src={qrCodeUrl}
              alt="QR Code"
              className="mx-auto h-40 border p-2 rounded"
            />
            <p className="text-sm text-gray-600 mt-2">
              Waiting for payment confirmation...
            </p>
            <button
              onClick={handleModalClose}
              className="mt-4 bg-gray-100 text-gray-700 py-2 px-4 rounded"
            >
              Cancel Payment
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={allowMultiplePayments}
                onChange={(e) => {
                  setAllowMultiplePayments(e.target.checked);
                  setSelectedMethods([]);
                }}
              />
              Allow multiple payments
            </label>

            <div className="grid grid-cols-2 gap-3">
              {allPaymentMethods.map((method) => (
                <button
                  key={method.name}
                  onClick={() => handleMethodToggle(method.name)}
                  className={`border p-3 rounded-lg text-center ${
                    selectedMethods.some((m) => m.name === method.name)
                      ? "border-blue-400 bg-blue-50"
                      : "border-gray-300"
                  }`}
                >
                  <img
                    src={method.logo}
                    alt={method.name}
                    className="h-6 mx-auto mb-2"
                  />
                  <span className="text-sm">{method.name}</span>
                </button>
              ))}
            </div>

            {selectedMethods.length > 0 && (
              <div className="space-y-2">
                {selectedMethods.map((method) => (
                  <div key={method.name} className="flex items-center gap-2">
                    <label className="w-20 text-sm">{method.name}</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={method.amount}
                      onChange={(e) =>
                        handleAmountChange(method.name, e.target.value)
                      }
                      onWheel={(e) => e.target.blur()}
                      className="flex-1 px-3 py-2 border rounded-md"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="text-sm text-gray-700 space-y-1 pt-2">
              <div className="flex justify-between">
                <span>Total:</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid:</span>
                <span>₹{totalPaid.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Remaining:</span>
                <span>₹{remainingBalance.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleModalClose}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmPayment}
                className={`flex-1 py-2 rounded text-white font-semibold ${
                  remainingBalance <= 0.01 && totalPaid > 0
                    ? "bg-blue-500 hover:bg-blue-600"
                    : "bg-gray-300 cursor-not-allowed"
                }`}
                disabled={remainingBalance > 0.01 || totalPaid === 0}
              >
                Confirm Payment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
