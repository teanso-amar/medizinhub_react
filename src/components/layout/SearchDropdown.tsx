"use client";

import { useState, useEffect, useRef } from "react";
import { useLazyQuery } from "@apollo/client/react";
import { useCartContext } from "@/context/CartContext";
import { useAddToCart } from "@/hooks/useAddToCart";
import { truncateText } from "@/utils/truncateText";
import { SEARCH_PRODUCTS } from "@/graphql/queries/searchProducts";

type SearchDropdownProps = {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  searchBarRef: React.RefObject<HTMLDivElement>;
};

type Product = {
  name: string;
  sku: string;
  special_price: number | null;
  not_for_online_sale: number | null;
  salable_quantity: number;
  quantity_contents: string;
  url_key: string;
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
  mhb_custom_attributes?: Array<{
    attribute_code: string;
    label: string;
    value: string;
  }>;
  cart_status?: {
    is_in_cart: boolean;
    quantity: number;
  };
};

export default function SearchDropdown({ isOpen, onClose, searchQuery, searchBarRef }: SearchDropdownProps) {
  // Missing state declarations - ADD THESE
  const [products, setProducts] = useState<Product[]>([]);
  const [addingItems, setAddingItems] = useState<Record<string, boolean>>({});
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  
  // Missing refs - ADD THESE
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout>();

  // Missing hooks - ADD THESE
  const { refreshItemCount } = useCartContext();
  const { addToCart } = useAddToCart();

  const [searchProducts, { loading, error, data }] = useLazyQuery(SEARCH_PRODUCTS, {
    fetchPolicy: "network-only",
    onCompleted: (completedData) => {
      console.log("✅ Search completed successfully");
      console.log("Raw data:", completedData);
      console.log("Products path:", completedData?.products);
      console.log("Items:", completedData?.products?.items);
      console.log("Products found:", completedData?.products?.items?.length || 0);
      
      if (completedData?.products?.items && Array.isArray(completedData.products.items)) {
        console.log("✅ Setting products:", completedData.products.items);
        setProducts(completedData.products.items);
      } else {
        console.log("❌ No items found in response");
        setProducts([]);
      }
    },
    onError: (error) => {
      console.error("❌ Search failed:", error);
      console.error("Error message:", error.message);
      console.error("Network error:", error.networkError);
      console.error("GraphQL errors:", error.graphQLErrors);
      setProducts([]);
    },
  });

  // Log when query state changes
  useEffect(() => {
    console.log("Query state:", { loading, error, data, productsLength: products.length });
    if (data) {
      console.log("📦 Full data object:", JSON.stringify(data, null, 2));
      console.log("📦 data.products:", data.products);
      console.log("📦 data.products.items:", data.products?.items);
    }
  }, [loading, error, data, products.length]);

  // Update products when data changes
  useEffect(() => {
    if (data?.products?.items && Array.isArray(data.products.items)) {
      console.log("🔄 Data changed, updating products:", data.products.items.length);
      setProducts(data.products.items);
    }
  }, [data]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        searchBarRef.current &&
        !searchBarRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, searchBarRef]);

  useEffect(() => {
    if (!isOpen) {
      setProducts([]);
      setAddingItems({});
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (searchQuery.trim().length < 2) {
      setProducts([]);
      return;
    }

    console.log("🔍 Initiating search for:", searchQuery.trim());

    debounceTimerRef.current = setTimeout(() => {
      console.log("🚀 Executing search query...");
      searchProducts({
        variables: {
          search: searchQuery.trim(),
          pageSize: 10,
          currentPage: 1,
        },
      });
    }, 500);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery, searchProducts]);

  const handleAddToCart = async (product: Product) => {
    const isOfflineOnly = product.not_for_online_sale !== null && product.not_for_online_sale !== 0;
    
    if (isOfflineOnly || addingItems[product.sku]) return;

    setAddingItems((prev) => ({ ...prev, [product.sku]: true }));

    try {
      await addToCart(product.sku, 1);
      refreshItemCount();
      window.dispatchEvent(new Event("cartMutationComplete"));
      // Mark item as added
      setAddedItems((prev) => ({ ...prev, [product.sku]: true }));
    } catch (error) {
      console.error("Add to cart failed:", error);
    } finally {
      setAddingItems((prev) => ({ ...prev, [product.sku]: false }));
    }
  };

  const getQuantityContents = (product: Product) => {
    const customAttr = product.mhb_custom_attributes?.find(
      (attr) => attr.attribute_code === "quantity_contents"
    );
    if (customAttr?.value) return customAttr.value;
    return product.quantity_contents || "1 Unit";
  };

  if (!isOpen) return null;

  return (
    <div ref={dropdownRef} className="bg-white rounded-lg shadow-2xl border border-gray-200 max-h-[500px] overflow-y-auto z-[100] scrollbar-hide"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-4 border-[#03C777] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && searchQuery.trim().length < 2 && (
        <div className="text-center py-8 text-gray-500 text-sm px-4">
          Type at least 2 characters to search
        </div>
      )}

      {!loading && searchQuery.trim().length >= 2 && products.length === 0 && (
        <div className="text-center py-8 text-gray-500 text-sm px-4">
          No products found for &quot;{searchQuery}&quot;
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="divide-y divide-gray-100">
          {products.map((product) => {
            const mrp = product.price_range.minimum_price.regular_price.value;
            const offerPrice = product.special_price || mrp;
            const isAdding = addingItems[product.sku];
            const quantityContents = getQuantityContents(product);
            const isOfflineOnly = product.not_for_online_sale !== null && product.not_for_online_sale !== 0;

            const isInCart = product.cart_status?.is_in_cart || addedItems[product.sku];


            return (
              <div
                key={product.sku}
                className="flex items-center justify-between p-4 hover:bg-[#E8F9F3] transition-colors cursor-pointer"
              >
                {/* Left Section - Product Info */}
                <div className="flex-1 min-w-0 pr-4">
                  <h3 className="font-semibold text-[#0C7C59] text-sm leading-tight">
                    {truncateText(product.name, 50)}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {quantityContents}
                  </p>
                </div>

                {/* Right Section - Price & Button */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  {/* Pricing */}
                  <div className="text-right">
                    <div className="text-base font-bold text-[#0C7C59]">
                      ₹{offerPrice}
                    </div>
                    <div className="text-xs text-gray-500">
                      MRP <span className="line-through">₹{mrp}</span>
                    </div>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => isInCart ? window.location.href = '/cart' : handleAddToCart(product)}
                    disabled={isOfflineOnly || isAdding}
                    className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                      isOfflineOnly
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : isInCart
                        ? "bg-[#0C7C59] text-white hover:bg-[#0a6b4d] active:scale-95"
                        : "bg-[#03C777] text-white hover:bg-[#02b369] active:scale-95"
                    } ${isAdding ? "opacity-75 cursor-wait" : ""}`}
                  >
                    {isOfflineOnly ? (
                      "Not For Sale"
                    ) : isAdding ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Adding...
                      </span>
                    ) : isInCart ? (
                      "Go to Cart"
                    ) : (
                      "Add to Cart"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}