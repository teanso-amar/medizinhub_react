"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getLocalCartCount } from "@/lib/cart";

type CartContextType = {
  localItemCount: number;
  refreshItemCount: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [localItemCount, setLocalItemCount] = useState(0);

  const refreshItemCount = () => {
    const count = getLocalCartCount();
    setLocalItemCount(count);
  };

  useEffect(() => {
    refreshItemCount();
    const handleChange = () => refreshItemCount();

    window.addEventListener("cartSyncSuccess", handleChange);
    window.addEventListener("cartMerged", handleChange);
    window.addEventListener("cartItemRemoved", handleChange);
    window.addEventListener("storage", handleChange);

    return () => {
      window.removeEventListener("cartSyncSuccess", handleChange);
      window.removeEventListener("cartMerged", handleChange);
      window.removeEventListener("cartItemRemoved", handleChange);
      window.removeEventListener("storage", handleChange);
    };
  }, []);

  return (
    <CartContext.Provider value={{ localItemCount, refreshItemCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCartContext must be used within CartProvider");
  return context;
}
