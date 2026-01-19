"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Search, ShoppingCart, User } from "lucide-react";
import CartDrawer from "./CartDrawer";
import { useCartContext } from "@/context/CartContext";
import SignInModal from "./SignInModal";
import SearchDropdown from "./SearchDropdown";
import { clearCart } from "@/lib/cart";
import Image from "next/image";


export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [location, setLocation] = useState("Enter your location");
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  
  // ✅ Simple: Just get from cookies via API call
  const [userName, setUserName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { localItemCount, refreshItemCount } = useCartContext();
  const searchBarRef = useRef<HTMLDivElement>(null)

    const fetchCustomerData = useCallback(async () => {
    try {
      // ✅ HttpOnly cookie is sent automatically
      const response = await fetch("/api/auth/verify", {
        method: "GET",
        credentials: "include",
      });

      const result = await response.json();

      if (result.authenticated && result.customer) {
        const { firstname, lastname } = result.customer;
        const fullName = `${firstname} ${lastname}`.trim();
        setUserName(fullName);
      } else {
        setUserName(null);
      }
    } catch (error) {
      console.error("Failed to fetch customer data:", error);
      setUserName(null);
    } finally {
      setIsLoading(false);
    }
  }, []);


    useEffect(() => {
    fetchCustomerData();
    refreshItemCount();

    const handleCartMerged = () => {
      console.log("🔄 Cart merged event received");
      fetchCustomerData();
      refreshItemCount();
    };

    const handleUserLoggedIn = () => {
      console.log("👤 User logged in event received");
      fetchCustomerData();
      refreshItemCount();
    };

    window.addEventListener("cartMerged", handleCartMerged);
    window.addEventListener("cartMutationComplete", refreshItemCount);
    window.addEventListener("userLoggedIn", handleUserLoggedIn);
    
    return () => {
      window.removeEventListener("cartMerged", handleCartMerged);
      window.removeEventListener("cartMutationComplete", refreshItemCount);
      window.removeEventListener("userLoggedIn", handleUserLoggedIn);
    };
  }, [fetchCustomerData, refreshItemCount]);


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(true);
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    if (value.trim().length > 0) {
      setIsSearchOpen(true);
    } else {
      setIsSearchOpen(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      setUserName(null);
      window.location.href = '/';
    } catch (error) {
      console.error("Logout failed:", error);
      setUserName(null);
      window.location.href = '/';
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-md">
        {/* Top Header */}
        <div className="border-b border-gray-200">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between gap-6">
              {/* Logo */}
              <Link href="/" className="flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Image
                    src="/images/logo.svg"
                    alt="MedizinHub"
                    width={96}
                    height={96}
                    className="object-contain"
                    priority
                  />
                </div>
              </Link>

              {/* Location */}
              <div className="hidden md:block text-left flex-shrink-0">
                <div className="text-xs text-gray-500">Delivery Location</div>
                <button
                  className="font-semibold text-gray-800 hover:text-[#03C777] transition-colors text-sm"
                  onClick={() => {
                    /* Open location modal */
                  }}
                >
                  {location} ✏️
                </button>
              </div>

              {/* Search Bar - Centered with max-width */}
              <div className="flex-1 max-w-xl mx-auto px-4" ref={searchBarRef}>
                <form onSubmit={handleSearch}>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchInputChange}
                      placeholder="Search for medicines, health products and more"
                      className="w-full pl-12 pr-32 py-3 border-2 text-[#313739] border-gray-200 rounded-full focus:border-[#03C777] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#03C777] text-white px-8 py-2 rounded-full font-semibold hover:bg-[#02b369] transition-colors"
                    >
                      Search
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-4 flex-shrink-0">
                {/* Cart */}
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative hover:scale-110 transition-transform"
                >
                  <ShoppingCart className="w-6 h-6 text-[#03C777]" />
                  {localItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#049b7e] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                      {localItemCount}
                    </span>
                  )}
                </button>

                {/* Sign In / User Name */}
              <div className="relative group">
                <button
                  onClick={() => {
                    if (!userName && !isLoading) {
                      setIsSignInOpen(true);
                    }
                  }}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-800 hover:text-[#03C777] transition-colors"
                  disabled={isLoading}
                >
                  <User className="w-5 h-5" />
                  <span className="hidden lg:inline whitespace-nowrap min-w-[140px] cursor-pointer text-left">
                    {userName || "Sign In / Sign Up"}
                  </span>
                </button>

                {/* Dropdown for logged in users */}
                {userName && (
                  <div className="hidden group-hover:block absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                    <Link
                      href="/account"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/orders"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="bg-[#049B7E]">
          <div className="container mx-auto px-4">
            <ul className="flex items-center justify-evenly text-white font-semibold">
              <li>
                <Link
                  href="/medicine"
                  className="block py-3 hover:text-gray-200 transition-colors"
                >
                  Medicine
                </Link>
              </li>
              <li>
                <Link
                  href="/lab-test"
                  className="block py-3 hover:text-gray-200 transition-colors"
                >
                  Lab Test
                </Link>
              </li>
              <li>
                <Link
                  href="/consultation"
                  className="block py-3 hover:text-gray-200 transition-colors"
                >
                  Online Doctor Consultation
                </Link>
              </li>
              <li>
                <Link
                  href="/healthcare"
                  className="block py-3 hover:text-gray-200 transition-colors"
                >
                  Healthcare Products
                </Link>
              </li>
              <li>
                <Link
                  href="/visit"
                  className="block py-3 hover:text-gray-200 transition-colors"
                >
                  Book Hospital Visit
                </Link>
              </li>
              <li>
                <Link
                  href="/offers"
                  className="block py-3 hover:text-gray-200 transition-colors"
                >
                  Offers
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      
      {/* Sign In Modal */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => {
          setIsSignInOpen(false);
        }}
      />

      {/* Search Dropdown - Portal to body with fixed positioning */}
      {isSearchOpen && searchBarRef.current && (
        <div 
          className="fixed z-[60]"
          style={{
            top: `${searchBarRef.current.getBoundingClientRect().bottom + 8}px`,
            left: `${searchBarRef.current.getBoundingClientRect().left}px`,
            width: `${searchBarRef.current.getBoundingClientRect().width}px`,
          }}
        >
          <SearchDropdown
            isOpen={isSearchOpen}
            onClose={() => {
              setIsSearchOpen(false);
              setSearchQuery("");
            }}
            searchQuery={searchQuery}
            searchBarRef={searchBarRef}
          />
        </div>
      )}
    </>
  );
}