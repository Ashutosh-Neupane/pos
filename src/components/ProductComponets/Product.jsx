import React, { useState, useEffect, useRef } from "react";
import Card from "./Card";

const Product = ({ products, setOrders, orders }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const productGridRef = useRef(null);

  const calculateItemsPerPage = () => {
    const width = window.innerWidth;
    if (width >= 1536) return 12;
    if (width >= 1280) return 10;
    if (width >= 1024) return 8;
    if (width >= 768) return 6;
    if (width >= 640) return 6;
    return 4;
  };

  useEffect(() => {
    const handleResize = () => {
      const newItemsPerPage = calculateItemsPerPage();
      setItemsPerPage(newItemsPerPage);
      setCurrentPage(1);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = products.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (page) => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    setCurrentPage(safePage);
    if (productGridRef.current) {
      productGridRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  useEffect(() => {
    const updatedTotalPages = Math.ceil(products.length / itemsPerPage);
    if (currentPage > updatedTotalPages) {
      setCurrentPage(1);
    }
  }, [products, itemsPerPage]);

  return (
    <div className="p-4 sm:p-6 rounded-lg shadow-inner h-full flex flex-col overflow-hidden">
      {/* Product Grid */}
      <section
        ref={productGridRef}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 flex-grow pr-2"
      >
        {currentProducts.length > 0 ? (
          currentProducts.map((product, index) => (
            <Card
              key={product.item_code || index}
              product={product}
              setOrders={setOrders}
              orders={orders}
              className="h-full"
            />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-500 py-10">
            No products found.
          </p>
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-4 space-x-1 flex-wrap ">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm bg-white text-gray-700 rounded shadow hover:bg-gray-100 disabled:opacity-50 hover:cursor-pointer"
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (page) =>
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 1 && page <= currentPage + 1)
            )
            .map((page) => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`px-3 py-1 text-sm rounded shadow transition hover:cursor-pointer ${
                  currentPage === page
                    ? "bg-blue-500 text-white font-semibold"
                    : "bg-white text-gray-700 hover:bg-blue-100"
                }`}
              >
                {page}
              </button>
            ))}

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1 text-sm bg-white text-gray-700 rounded shadow hover:bg-gray-100 disabled:opacity-50 hover:cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Product;
