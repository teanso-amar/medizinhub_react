  "use client";

  import { useQuery } from "@apollo/client/react";
  import { GET_CART } from "@/graphql/queries/getCart";
  import { getCartId, syncCartItemsFromBackend } from "@/lib/cart";
  import { useEffect, useState } from "react";

  export function useCartSummary() {
    const [cartId, setCartId] = useState<string | null>(null);

    useEffect(() => {
      const updateCartId = () => setCartId(getCartId());
      updateCartId();
      window.addEventListener("storage", updateCartId);
      window.addEventListener("cartIdUpdated", updateCartId);
      return () => {
        window.removeEventListener("storage", updateCartId);
        window.removeEventListener("cartIdUpdated", updateCartId);
      };
    }, []);

    const { data, refetch, loading } = useQuery(GET_CART, {
      variables: { cartId: cartId ?? "" },
      skip: !cartId,
      fetchPolicy: "cache-and-network",
    });

    useEffect(() => {
      if (data?.cart?.items) syncCartItemsFromBackend(data.cart.items);
    }, [data]);

    return {
      cart: data?.cart ?? null,
      refetch,
      loading,
    };
  }
