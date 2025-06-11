import React, { useState, useEffect, useRef } from "react"; // Import useRef
import Card from "./Card";

const Product = ({ products, setOrders, orders }) => {
  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(products.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = products.slice(startIndex, startIndex + itemsPerPage);

  // Ref to the product grid section for scroll-to-top on page change
  const productGridRef = useRef(null);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // Scroll to the top of the product grid when changing pages
      if (productGridRef.current) {
        productGridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // Log statements for debugging (can be removed in production)
  // useEffect(() => {
  //   console.log("Total Products:", products.length);
  //   console.log("Items per Page:", itemsPerPage);
  //   console.log("Total Pages (calculated):", totalPages);
  //   console.log("Current Page:", currentPage);
  //   console.log("Number of currentProducts:", currentProducts.length);
  // }, [products.length, itemsPerPage, totalPages, currentPage, currentProducts.length]);


  return (
    // Main container for the product display area
    // Added `overflow-hidden` to prevent content overflow from children
    // `h-full` to ensure it takes available height within its parent (`Menu` component)
    // `flex-col` for vertical stacking of grid and pagination
    // `bg-gray-50` for a subtle background color that enhances product cards
    <div className="p-4 sm:p-6 bg-gray-50 rounded-lg shadow-inner h-full flex flex-col overflow-hidden">
      {/* Section for displaying product cards in a responsive grid */}
      {/* `overflow-y-auto` makes the product list scrollable independently */}
      {/* `flex-grow` ensures the grid takes up available space, pushing pagination to the bottom */}
      {/* Updated grid columns for better mobile density: start with 2 cols, then 3, 4, 5+ */}
      <section
        ref={productGridRef} // Assign ref to scroll to
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4 flex-grow overflow-y-auto pr-2 custom-scrollbar" // Added custom-scrollbar for better aesthetics
      >
        {currentProducts.map((product, index) => (
          // Each product is rendered using the Card component
          <Card
            key={product.item_code || index} // Use item_code for a more stable key if available, fallback to index
            product={product}
            setOrders={setOrders}
            orders={orders}
          />
        ))}
        {currentProducts.length === 0 && (
          <p className="col-span-full text-center text-gray-500 py-10">No products found.</p>
        )}
      </section>

      {/* Pagination Controls */}
      {/* Conditional rendering: only show if totalPages > 1 */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-4 sm:mt-6 space-x-2 sm:space-x-3 flex-wrap"> {/* `flex-wrap` for smaller screens */}
          {/* Previous button */}
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white text-gray-700 rounded-md shadow-sm
                       hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
                       transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-300
                       text-sm sm:text-base" // Responsive button size
          >
            Previous
          </button>

          {/* Page number buttons */}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (page) =>
                page === 1 || // Always show first page
                page === totalPages || // Always show last page
                (page >= currentPage - 1 && page <= currentPage + 1) // Show current and adjacent pages
            )
            .map((page) => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-md shadow-sm text-sm sm:text-base
                            ${
                              currentPage === page
                                ? "bg-green-500 text-white font-semibold" // Active page style
                                : "bg-white text-gray-700 hover:bg-gray-100"
                            }
                            transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-400`}
              >
                {page}
              </button>
            ))}

          {/* Next button */}
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white text-gray-700 rounded-md shadow-sm
                       hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
                       transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-300
                       text-sm sm:text-base" // Responsive button size
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Product;