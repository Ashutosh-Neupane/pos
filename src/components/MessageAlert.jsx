const MessageAlert = ({ message }) => {
  if (!message.text) return null;

  return (
    <div
      className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded shadow-lg z-100 transition-opacity duration-300 ${
        message.type === "error" ? "bg-red-500" : "bg-green-500"
      } text-white`}
    >
      {message.text}
    </div>
  );
};

export default MessageAlert;
