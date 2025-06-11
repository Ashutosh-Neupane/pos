import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faTimes } from "@fortawesome/free-solid-svg-icons";
import { useState, useRef, useEffect } from "react";

const SearchBar = ({ inputProduct, setInputProduct }) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClearInput = () => {
    setInputProduct("");
    inputRef.current.focus();
  };

  return (
    <div
      ref={containerRef}
      className="relative mt-4 mx-auto w-full max-w-md sm:max-w-sm px-2"
      // max-w-md for larger mobile, sm:max-w-sm for smaller devices
    >
      <label
        className={`
          flex items-center gap-3 px-3 py-2 rounded-full border
          shadow-sm transition-all duration-200
          ${isFocused ? "border-green-500 ring-2 ring-green-100" : "border-gray-300"}
          bg-white
          text-gray-700
        `}
      >
        <FontAwesomeIcon
          icon={faSearch}
          className={`text-base sm:text-lg transition-colors duration-200 ${
            isFocused ? "text-green-500" : "text-gray-400"
          }`}
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder="Search for products..."
          className="flex-grow p-2 m-0 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent text-sm sm:text-base"
          onChange={(e) => setInputProduct(e.target.value)}
          onFocus={() => setIsFocused(true)}
          value={inputProduct}
          ref={inputRef}
          aria-label="Search for products"
          autoComplete="off"
          spellCheck="false"
          enterKeyHint="search"
        />
        {inputProduct && (
          <button
            type="button"
            onClick={handleClearInput}
            className="text-gray-500 hover:text-gray-700 focus:outline-none transition-colors duration-200"
            aria-label="Clear search input"
            style={{ touchAction: "manipulation" }} // better for mobile tap
          >
            <FontAwesomeIcon icon={faTimes} className="text-base sm:text-lg" />
          </button>
        )}
      </label>
    </div>
  );
};

export default SearchBar;
