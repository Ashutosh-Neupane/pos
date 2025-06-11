const PaymentMethod = ({ name, logo, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-3 h-[10rem] align-middle py-2 px-4 text-gray-600  rounded transition delay-75 hover:scale-105"
    >
      
      <img src={logo} alt={`${name} logo`} className="h-[50%] w-[50%] object-contain" />
      <span className="text-3xl font-semibold">{name}</span>
    </button>
  );
};

export default PaymentMethod;
