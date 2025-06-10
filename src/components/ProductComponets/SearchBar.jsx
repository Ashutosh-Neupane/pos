import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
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

  return (
    <div ref={containerRef} className="relative mt-3">
      <label className="flex border border-gray-400 p-2 w-[20rem] m-2 gap-4 items-center focus-within:border-gray-500 rounded-xl">
        <FontAwesomeIcon icon={faSearch} />
        <input
          type="text"
          placeholder="Search"
          className="p-0 m-0 font-inherit w-full focus:outline-none"
          onChange={(e) => setInputProduct(e.target.value)}
          onFocus={() => setIsFocused(true)}
          value={inputProduct}
          ref={inputRef}
        />
      </label>

      
    </div>
  );
};

export default SearchBar;
