"use client";

import { useQuery } from "@apollo/client/react";
import ProductCard from "../ProductCard";
import { SEARCH_PRODUCTS } from "@/graphql/queries/searchProducts";
import FilterSidebar from "./FilterSidebar";
import { useCallback, useEffect, useRef, useState } from "react";
import { debounce } from "lodash";
import Image from "next/image";

type SearchResultProps = {
  query: string;
};

type Product = {
  sku: string;
  name: string;
  special_price: number | null;
  not_for_online_sale: number | null;
  price_range: {
    minimum_price: {
      regular_price: {
        value: number;
      };
    };
  };
  small_image?: {
    url: string;
  };
};

type SearchProductsResponse = {
  products: {
    items: Product[];
    page_info?: {
      current_page: number;
      total_pages: number;
    };
    total_count: number;
  };
};

type SortOption = {
  price?: "ASC" | "DESC";
  name?: "ASC" | "DESC";
};

const sortMap: Record<string, SortOption> = {
  price_asc: { price: "ASC" },
  price_desc: { price: "DESC" },
  name_asc: { name: "ASC" },
  name_desc: { name: "DESC" },
};

const sortLabels: Record<string, string> = {
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
  name_asc: "Name: A to Z",
  name_desc: "Name: Z to A",
};

export default function SearchResult({ query }: SearchResultProps) {
  // State for filter to call api
  const [filters, setFilters] = useState<any>({});
  const [sort, setSort] = useState<SortOption>({
    // price: "ASC",
  });
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // const [currentPage, setCurrentPage] = useState<number>(1);

  // use ref and intersection observer for infinite scroll
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Static Variables
  const pageSize = 20;
  const trimmedQuery = query.trim();
  const isValidQuery = trimmedQuery.length >= 2;
  const hasFilters = Object.keys(filters || {}).length > 0;

  const { data, fetchMore, loading, error } = useQuery<SearchProductsResponse>(
    SEARCH_PRODUCTS,
    {
      variables: {
        ...(hasFilters ? {} : { search: trimmedQuery }),
        pageSize,
        currentPage: 1,
        ...(hasFilters && { filter: filters }),
        ...(sort && { sort: sort }),
      },
      notifyOnNetworkStatusChange: true,
    },
  );

  const products = data?.products?.items ?? [];
  const pageInfo = data?.products?.page_info;
  const total_count = data?.products?.total_count ?? 0;
  const totalPages = pageInfo?.total_pages ?? 1;
  const currentPage = pageInfo?.current_page ?? 1;

  const loadNextPage = useCallback(() => {
    if (loading) return;
    if (currentPage >= totalPages) return;

    fetchMore({
      variables: { currentPage: currentPage + 1 },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) return prev;
        return {
          products: {
            ...fetchMoreResult.products,
            items: [...prev.products.items, ...fetchMoreResult.products.items],
          },
        };
      },
    });

    // setCurrentPage((prev) => prev + 1);
  }, [loading, currentPage, totalPages, fetchMore]);

  const lastProductRef = useCallback(
    (node: HTMLDivElement | null) => {
      // Stop observing if already loading or last page
      if (loading || currentPage >= totalPages) return;

      if (observerRef.current) observerRef.current.disconnect();

      const handleIntersect = debounce(
        (entries: IntersectionObserverEntry[]) => {
          if (entries[0].isIntersecting) loadNextPage();
        },
        200,
      );
      observerRef.current = new IntersectionObserver(handleIntersect);
      if (node) observerRef.current.observe(node);
    },
    [loading, currentPage, totalPages, loadNextPage],
  );
  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
    console.log(newFilters);
    // setCurrentPage(1);
    // setIsInfinite(false);
  };
  const handlePageClick = (page: number) => {
    const index = (page - 1) * pageSize;
    const element = document.getElementById(`product-${index}`);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  function getPageWindow(
    currentPage: number,
    totalPages: number,
    windowSize = 3,
  ): number[] {
    if (totalPages <= windowSize) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const half = Math.floor(windowSize / 2);

    let start = currentPage - half;
    let end = currentPage + half;

    if (start < 1) {
      start = 1;
      end = windowSize;
    }

    if (end > totalPages) {
      end = totalPages;
      start = totalPages - windowSize + 1;
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }
  const pages = getPageWindow(currentPage, totalPages, 3);

  // handle sort
  const handleSort = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedKey = e.target.value;
    const sortOption = sortMap[selectedKey];
    if (sortOption) {
      setSort(sortOption);
    }
  };

  // if (products?.length <= 0 && !loading) {
  //   return (
  //     <div className="flex flex-col gap-3 mt-15 mb-20  justify-center items-center">
  //       <Image
  //         src="/images/search/empty-search.png"
  //         alt="No result found"
  //         width={300}
  //         height={300}
  //       />
  //       <div className="text-[#063851] text-xl font-semibold">
  //         Sorry, No Result Found!
  //       </div>
  //       <p className="text-[#859CA8] text-base max-w-150 text-center mx-auto">
  //         We couldn’t find any products matching your search for{" "}
  //         <span className="text-[#063851] font-semibold">
  //           ”{query.charAt(0).toUpperCase() + query.slice(1).toLowerCase()}”
  //         </span>
  //         . Please check the spelling or try searching for something else...
  //       </p>
  //     </div>
  //   );
  // }

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");

    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) {
        setIsSortOpen(false);
        setIsFilterOpen(false);
      }
    };

    // Run once on mount
    handleChange(mq);

    // Listen for breakpoint changes
    mq.addEventListener("change", handleChange);

    return () => {
      mq.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <section className="bg-linear-to-b from-gray-50 to-white pt-5 pb-10">
      <div className="container mx-auto px-4 lg:max-w-[1200px] xl:max-w-[1300px] text-[#333333]">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center">
          <div>
            <h1 className="text-2xl font-semibold">
              Search Results for &apos;
              {query.charAt(0).toUpperCase() + query.slice(1).toLowerCase()}
              &apos;
            </h1>
            <h2 className="text-[#859CA8] text-[18px] mt-2">
              Showing &quot;
              {total_count === 0
                ? "0 results found"
                : total_count <= 20
                  ? `${total_count} related products`
                  : `${total_count}+ related products`}
              &quot;
            </h2>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <p className="text-sm font-medium">Sort By:</p>
            <select
              value={Object.keys(sortMap).find(
                (key) => JSON.stringify(sortMap[key]) === JSON.stringify(sort),
              )}
              onChange={handleSort}
              className="border rounded-md px-3 py-1.5 text-sm"
            >
              {Object.keys(sortMap).map((key) => (
                <option key={key} value={key}>
                  {sortLabels[key]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:hidden flex gap-5 mt-4">
            <button
              type="button"
              onClick={() => setIsSortOpen(true)}
              className="shadow-[0px_0px_5px_0px_rgba(0,0,0,0.20)] rounded-md px-4 py-1 text-sm font-medium"
            >
              Sort
            </button>
            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              className="shadow-[0px_0px_5px_0px_rgba(0,0,0,0.20)] rounded-md px-4 py-1 text-sm font-medium"
            >
              Filter
            </button>
          </div>
        </div>
        <div className="grid grid-cols-12 mt-6 gap-4">
          <div className="hidden md:block col-span-3 ">
            <FilterSidebar
              onFilterChange={handleFilterChange}
              openMobileFilter={isFilterOpen}
              onClose={() => setIsFilterOpen(false)}
            />
          </div>

          <div className="col-span-12 md:col-span-9 flex flex-col items-center min-h-screen">
            {/* Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-2 max-w-fit space-y-6">
              {products.map((item, index) => {
                const mrp = item.price_range.minimum_price.regular_price.value;
                const offerPrice = item.special_price ?? mrp;
                const discount =
                  item.special_price != null
                    ? Math.round(((mrp - offerPrice) / mrp) * 100)
                    : 0;

                const isLast = index === products.length - 1;

                return (
                  <div
                    key={`${item.sku}-${index}`}
                    id={`${item.sku}-${index}`}
                    ref={isLast ? lastProductRef : null}
                    className="h-fit max-w-fit"
                  >
                    <ProductCard
                      sku={item.sku}
                      name={item.name}
                      image={item?.small_image?.url}
                      mrp={mrp}
                      offerPrice={offerPrice}
                      discount={discount}
                      offlineOnly={!!item?.not_for_online_sale}
                    />
                  </div>
                );
              })}
            </div>

            {/* Loader */}
            {loading && (
              <div className="flex justify-center py-4">
                <p>Loading products...</p>
              </div>
            )}

            {/* Pagination */}
            <div className="flex justify-center mt-4 gap-4 bg-white">
              {/* Previous */}
              <button
                disabled={currentPage === 1}
                className={`px-4 py-1 min-w-25 rounded-full ${
                  currentPage === 1
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                Previous
              </button>

              {/* Pages */}
              <div className="rounded-full shadow-[0px_4px_20px_0px_rgba(0,0,0,0.2)] flex justify-center px-6 min-w-30 py-2">
                <div className="flex gap-2">
                  {pages.map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageClick(page)}
                      className={`h-8 min-w-8 rounded-full text-sm ${
                        page === currentPage ? "bg-green-600 text-white" : ""
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              </div>

              {/* Next */}
              <button
                disabled={currentPage === totalPages}
                className={`px-6 min-w-25 py-1 rounded-full ${
                  currentPage === totalPages
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobil responsive sort dropdown */}
      {isSortOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setIsSortOpen(false)}
          />

          {/* Bottom Sheet */}
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl  text-black animate-slide-up">
            <div className="flex items-center justify-between p-4 border-b ">
              <p className="text-base font-semibold text-[#036c58]">Sort By</p>
              <button
                onClick={() => setIsSortOpen(false)}
                className="text-sm text-gray-500"
              >
                close
              </button>
            </div>

            <ul className="flex flex-col-reverse justify-center gap-4 px-6 py-4 text-black">
              {Object.keys(sortMap).map((key) => {
                const isActive =
                  JSON.stringify(sortMap[key]) === JSON.stringify(sort);

                return (
                  <li key={key} className="list-none">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="mobile-sort"
                        checked={isActive}
                        className="w-5 h-5 accent-green-600"
                        onChange={() => {
                          handleSort({
                            target: { value: key },
                          } as React.ChangeEvent<HTMLSelectElement>);
                          setIsSortOpen(false);
                        }}
                      />
                      <span className="ml-5">{sortLabels[key]}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
