import { useEffect, useState } from "react";

const MessageAlert = ({ message }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (message.text) {
      setShow(true);
      const timer = setTimeout(() => setShow(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!message.text || !show) return null;

  return (
    <div
      className={`fixed top-6 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-lg shadow-xl z-[9999] text-sm sm:text-base font-medium text-white transition-all duration-500 ease-in-out animate-slide-down ${
        message.type === "error" ? "bg-red-600" : "bg-green-600"
      }`}
      role="alert"
      aria-live="polite"
    >
      {message.text}
    </div>
  );
};

export default MessageAlert;
