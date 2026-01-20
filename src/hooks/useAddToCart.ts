"use client";

import { useMutation } from "@apollo/client/react";
import { ADD_TO_CART } from "@/graphql/mutations/addToCart";
import { useGuestCart } from "./useGuestCart";

export function useAddToCart() {
  const { ensureCartId } = useGuestCart();

  const [addToCartMutation, { loading, error, data }] = useMutation(ADD_TO_CART, {
    onError: (error) => console.error("Add to cart failed:", error),
  });

  const addToCart = async (sku: string, qty = 1) => {
    const cartId = await ensureCartId();
  console.log("hooke id",cartId)

    const response = await addToCartMutation({
      variables: { cartId, sku, qty },
    });
    const addedItem = response?.data?.addProductsToCart?.cart?.items?.find(
      (item: any) => item.product.sku === sku
    );

    if (!addedItem) throw new Error("Add to cart failed");

    // ✅ Trigger refetch after successful add
    window.dispatchEvent(new Event("cartMutationComplete"));

    return { cartItemId: addedItem.id, quantity: addedItem.quantity };
  };

  return {  addToCart,
  isAddingToCart: loading,
  error, };
}