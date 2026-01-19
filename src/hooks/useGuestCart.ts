"use client";

import { useMutation } from "@apollo/client/react";
import { CREATE_EMPTY_CART } from "@/graphql/mutations/createEmptyCart";
import { getCartId, setCartId, syncCartItemsFromBackend } from "@/lib/cart";
import apolloClient from "@/lib/apollo-client";
import { GET_CART } from "@/graphql/queries/getCart";
import { GET_CUSTOMER } from "@/graphql/queries/customer"; 

export function useGuestCart() {
  const [createEmptyCart] = useMutation(CREATE_EMPTY_CART);

  const ensureCartId = async (): Promise<string> => {
  // ✅ Check authentication status
  try {
    const authCheck = await fetch("/api/auth/verify", {
      method: "GET",
      credentials: "include",
    });

    const authResult = await authCheck.json();

    // ✅ If authenticated, get customer cart
    if (authResult.authenticated && authResult.customer) {
      try {
        const { data } = await apolloClient.query({
          query: GET_CUSTOMER, // ✅ Use GET_CUSTOMER query
          fetchPolicy: "network-only",
          context: {
            fetchOptions: {
              credentials: 'include',
            },
          },
        });

        if (data?.customerCart?.id) {
          const customerCartId = data.customerCart.id;
          
          // Sync items from backend
          if (data.customerCart.items) {
            syncCartItemsFromBackend(data.customerCart.items);
          }
          
          setCartId(customerCartId);
          return customerCartId;
        }
      } catch (error) {
        console.error("Failed to get customer cart:", error);
        // Fall through to guest cart
      }
    }
  } catch (error) {
    console.error("Auth check failed:", error);
    // Fall through to guest cart
  }

  // ✅ GUEST USER: Get or create guest cart
  let cartId = getCartId();

  if (!cartId) {
    const { data } = await createEmptyCart();
    cartId = data.createEmptyCart; 
    setCartId(cartId);
  }

  return cartId;
};

  return { ensureCartId };
}