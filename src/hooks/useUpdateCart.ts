"use client";

import { useMutation } from "@apollo/client/react";
import { UPDATE_CART_ITEM, REMOVE_CART_ITEM } from "@/graphql/mutations/updateCartItems";
import { GET_CART } from "@/graphql/queries/getCart";

export function useUpdateCart() {
  const [updateCartItemMutation] = useMutation(UPDATE_CART_ITEM, {
    onError: (error) => console.error("Cart update failed:", error),
  });

  const [removeCartItemMutation] = useMutation(REMOVE_CART_ITEM, {
    onError: (error) => console.error("Remove item failed:", error),
  });

  const updateQuantity = async (itemId: number, qty: number, cartId: string) => {
    if (!cartId) return;
    
    try {
      await updateCartItemMutation({ 
        variables: { cartId, itemId, qty },
        // ✅ REMOVED optimisticResponse completely
        update: (cache) => {
          const itemCacheId = cache.identify({ 
            __typename: "SimpleCartItem",
            id: itemId 
          });
          
          if (itemCacheId) {
            cache.modify({
              id: itemCacheId,
              fields: {
                quantity() {
                  return qty;
                },
              },
            });
          }
        },
        refetchQueries: [{ query: GET_CART, variables: { cartId } }],
        awaitRefetchQueries: false,
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes("Could not find cart item")) {
        console.log(`[API] Item ${itemId} not found, likely removed`);
        return;
      }
      throw error;
    }
  };

  const removeItem = async (itemId: number, cartId: string) => {
    if (!cartId) return;
    
    await removeCartItemMutation({ 
      variables: { cartId, itemId },
      // ✅ REMOVED optimisticResponse completely
      update: (cache) => {
        const cartCacheId = cache.identify({ __typename: "Cart", id: cartId });
        
        cache.modify({
          id: cartCacheId,
          fields: {
            items(existingItems = [], { readField }) {
              return existingItems.filter(
                (itemRef: any) => readField("id", itemRef) !== itemId
              );
            },
          },
        });
        
        cache.evict({ 
          id: cache.identify({ 
            __typename: "SimpleCartItem",
            id: itemId 
          }) 
        });
        cache.gc();
      },
      refetchQueries: [{ query: GET_CART, variables: { cartId } }],
      awaitRefetchQueries: true,
    });
  };

  return { updateQuantity, removeItem };
}