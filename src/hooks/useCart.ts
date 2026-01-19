"use client";

import { useQuery } from "@apollo/client/react";
import { GET_CART } from "@/graphql/queries/getCart";
import { getCartId } from "@/lib/cart";
import { useEffect, useState } from "react";

export function useCart() {
  const [cartId, setCartId] = useState<string | null>(null);

  // ✅ Track cartId changes reactively
  useEffect(() => {
    const updateCartId = () => {
      const id = getCartId();
      setCartId(id);
    };
    
    updateCartId();

    // ✅ Listen to all cart-related events
    window.addEventListener("storage", updateCartId);
    window.addEventListener("cartIdUpdated", updateCartId);
    window.addEventListener("cartMerged", updateCartId);
    window.addEventListener("userLoggedIn", updateCartId);

    return () => {
      window.removeEventListener("storage", updateCartId);
      window.removeEventListener("cartIdUpdated", updateCartId);
      window.removeEventListener("cartMerged", updateCartId);
      window.removeEventListener("userLoggedIn", updateCartId);
    };
  }, []);

  const { data, loading, error, refetch } = useQuery(GET_CART, {
    variables: { cartId: cartId || "" },
    skip: !cartId,
    fetchPolicy: "cache-first", // ✅ Read from cache first (instant)
    nextFetchPolicy: "cache-and-network", // ✅ Then refresh in background
    // ❌ Remove pollInterval - use event-driven updates instead
  });

  // ✅ Listen for mutation completions and refetch
  useEffect(() => {
    const handleMutationComplete = () => {
      if (cartId) {
        refetch();
      }
    };

    window.addEventListener("cartMutationComplete", handleMutationComplete);
    return () => window.removeEventListener("cartMutationComplete", handleMutationComplete);
  }, [cartId, refetch]);

  const getItemBySku = (sku: string) => {
    if (!data?.cart?.items) return null;
    return data.cart.items.find(
      (item: any) => item.product.sku === sku
    ) || null;
  };

  const itemCount = data?.cart?.items?.length || 0;

  return {
    cart: data?.cart || null,
    loading,
    error,
    refetch,
    getItemBySku,
    itemCount,
  };
}