"use client";

import { useMutation } from "@apollo/client/react";
import { MERGE_CARTS } from "@/graphql/mutations/mergeCarts";
import { GET_CUSTOMER } from "@/graphql/queries/customer";
import { GET_CART } from "@/graphql/queries/getCart";
import { getCartId, setCartId, syncCartItemsFromBackend } from "@/lib/cart";
import apolloClient from "@/lib/apollo-client";
import { clearGuestCartId } from "@/lib/cart";

export function useMergeCarts() {
  const [mergeCartsMutation] = useMutation(MERGE_CARTS, {
    client: apolloClient,
  });

  const mergeCarts = async () => {
    try {
      const guestCartId = getCartId();
      
      console.log("🛒 Starting cart merge process...");
      console.log("Guest Cart ID:", guestCartId);

      // ✅ Get customer cart with items
      const { data: customerData } = await apolloClient.query({
        query: GET_CUSTOMER,
        fetchPolicy: 'network-only',
        context: {
          fetchOptions: {
            credentials: 'include',
          },
        },
      });

      const customerCartId = customerData?.customerCart?.id;
      const customerCartItems = customerData?.customerCart?.items || [];

      if (!customerCartId) {
        throw new Error("Failed to get customer cart");
      }

      console.log("Customer Cart ID:", customerCartId);
      console.log("Existing customer cart items:", customerCartItems.length);

      // ✅ Merge only if guest cart exists and is different
      if (guestCartId && guestCartId !== customerCartId) {
        console.log("🔄 Merging guest cart into customer cart...");
        
        const { data } = await mergeCartsMutation({
          variables: {
            sourceCartId: guestCartId,
            destinationCartId: customerCartId,
          },
          context: {
            fetchOptions: {
              credentials: 'include',
            },
          },
          refetchQueries: [
            {
              query: GET_CUSTOMER,
            },
          ],
          awaitRefetchQueries: true,
        });

        const mergedItems = data?.mergeCarts?.items || [];
        syncCartItemsFromBackend(mergedItems);
        
        console.log("✅ Cart merged successfully!");
        console.log("Merged items:", mergedItems.length);
      } else {
        // ✅ No guest cart or same cart, just sync existing items
        syncCartItemsFromBackend(customerCartItems);
        
        console.log("✅ Customer cart loaded!");
        console.log("Items:", customerCartItems.length);
      }

      // ✅ Update localStorage with customer cart ID
      clearGuestCartId();
      setCartId(customerCartId);

      // ✅ Trigger UI refresh
      window.dispatchEvent(new Event("cartMerged"));
      window.dispatchEvent(new Event("cartMutationComplete"));

      return customerCartId;
      
    } catch (error) {
      console.error("❌ Failed to merge carts:", error);
      throw error;
    }
  };

  return { mergeCarts };
}