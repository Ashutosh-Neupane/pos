import { useState, useRef, useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faTimes } from "@fortawesome/free-solid-svg-icons";
import { v4 as uuidv4 } from "uuid";


const SearchBar = ({
  inputProduct,
  setInputProduct,
  searchBy,
  allItems = [],
  productsFullList = [],
  onBarcodeMatch = () => {},
  compact = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClearInput = () => {
    setInputProduct("");
    inputRef.current?.focus();
  };

  const handleItemClick = (item) => {
    setInputProduct(item);
    inputRef.current?.focus();
  };

  // Detect and handle barcode match
  useEffect(() => {
    const trimmedInput = inputProduct.trim().toLowerCase();
    if (!trimmedInput) return;

    const matchedProduct = productsFullList.find(
      (product) =>
        product.barcode && product.barcode.toLowerCase() === trimmedInput
    );

    if (matchedProduct) {
      onBarcodeMatch(matchedProduct);
      setInputProduct(""); // Clear after match
    }
  }, [inputProduct, productsFullList, onBarcodeMatch, setInputProduct]);

  const filteredItems = useMemo(() => {
    const query = inputProduct.toLowerCase();
    return allItems.filter((item) => {
      if (typeof item === "string") {
        return item.toLowerCase().includes(query);
      }
      return item?.item_name?.toLowerCase().includes(query);
    });
  }, [inputProduct, allItems]);

  const showDropdown =
    isFocused && searchBy === "Group" && inputProduct.length > 1;

  return (
    <div ref={containerRef} className="relative w-full">
      <label
        className={`flex items-center gap-3 px-3 py-2 rounded-full border transition-all duration-200 shadow-sm ${
          isFocused
            ? "border-blue-500 ring-2 ring-blue-100"
            : "border-gray-300"
        } bg-white text-gray-700`}
      >
        <FontAwesomeIcon
          icon={faSearch}
          className={`text-base sm:text-lg transition-colors duration-200 ${
            isFocused ? "text-blue-500" : "text-gray-400"
          }`}
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder={`Search by ${searchBy}...`}
          className="flex-grow p-1 m-0 text-gray-900 placeholder-gray-400 overflow-hidden whitespace-nowrap text-ellipsis focus:outline-none bg-transparent text-sm sm:text-base"
          onChange={(e) => setInputProduct(e.target.value)}
          onFocus={() => setIsFocused(true)}
          value={inputProduct}
          ref={inputRef}
          aria-label={`Search by ${searchBy}...`}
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
            style={{ touchAction: "manipulation" }}
          >
            <FontAwesomeIcon icon={faTimes} className="text-base sm:text-lg" />
          </button>
        )}
      </label>

      {showDropdown && (
        <ul className="absolute left-0 right-0 top-full mt-1 z-10 px-2 py-2 border border-gray-200 rounded-lg bg-white shadow-xl max-h-60 overflow-y-auto space-y-1">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, index) => (
              <li
                key={index}
                onClick={() => handleItemClick(item)}
                className="cursor-pointer px-3 py-2 rounded-md text-gray-700 text-sm hover:bg-blue-100 hover:text-blue-800 transition-colors truncate"
                title={typeof item === "string" ? item : item.item_name}
              >
                {typeof item === "string" ? item : item.item_name}
              </li>
            ))
          ) : (
            <li className="text-sm text-gray-500 px-3 py-2 text-center italic">
              No product in this category
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;
