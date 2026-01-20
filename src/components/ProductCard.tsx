"use client";

import { truncateText } from "@/utils/truncateText";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useCart } from "@/hooks/useCart";
import { useUpdateCart } from "@/hooks/useUpdateCart";

type Product = {
  sku: string;
  name: string;
  image?: string;
  mrp: number;
  offerPrice: number;
  discount?: number;
  offlineOnly?: boolean;
};

export default function ProductCard({
  sku,
  name,
  image,
  mrp,
  offerPrice,
  discount,
  offlineOnly,
}: Product) {
  const { addToCart } = useAddToCart();
  const { cart, getItemBySku } = useCart();
  const { updateQuantity, removeItem } = useUpdateCart();

  const cartItem = getItemBySku(sku);
  const actualQuantity = cartItem?.quantity ?? 0;
  const cartItemId = cartItem?.id || null;

  const [optimisticQty, setOptimisticQty] = useState<number | null>(null);
  const [isAddingFirstTime, setIsAddingFirstTime] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState(false);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const displayQty = optimisticQty ?? actualQuantity;

  // ✅ Clear loading when item appears in cart
  useEffect(() => {
    if (isAddingFirstTime && actualQuantity > 0) {
      setIsAddingFirstTime(false);
    }
  }, [actualQuantity, isAddingFirstTime]);

  // ✅ FIXED: Only clear optimistic when actual catches up AND no pending update
  useEffect(() => {
    if (
      optimisticQty !== null &&
      actualQuantity === optimisticQty &&
      !pendingUpdate
    ) {
      setOptimisticQty(null);
    }
  }, [actualQuantity, optimisticQty, pendingUpdate]);

  useEffect(() => {
    const resetState = () => {
      setOptimisticQty(null);
      setIsAddingFirstTime(false);
      setPendingUpdate(false);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };

    window.addEventListener("cartMerged", resetState);
    window.addEventListener("userLoggedIn", resetState);

    return () => {
      window.removeEventListener("cartMerged", resetState);
      window.removeEventListener("userLoggedIn", resetState);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const executeUpdate = useCallback(
    async (itemId: number, quantity: number, cartId: string) => {
      setPendingUpdate(true); // ✅ Mark update as pending
      try {
        await updateQuantity(itemId, quantity, cartId);
        window.dispatchEvent(new Event("cartMutationComplete"));
      } catch (error) {
        console.error("Update failed:", error);
        setOptimisticQty(null);
      } finally {
        setPendingUpdate(false);
      }
    },
    [updateQuantity],
  );

  // ✅ Add first item
  const handleAddFirstTime = async () => {
    if (offlineOnly || isAddingFirstTime || cartItemId) return;

    setIsAddingFirstTime(true);
    setOptimisticQty(1);

    try {
      await addToCart(sku, 1);
      window.dispatchEvent(new Event("cartMutationComplete"));
    } catch (error) {
      console.error("Add failed:", error);
      setOptimisticQty(null);
      setIsAddingFirstTime(false);
    }
  };

  // ✅ Increment - instant UI update
  const handleIncrement = () => {
    if (!cartItemId || !cart?.id || offlineOnly) return;

    const newQty = displayQty + 1;
    setOptimisticQty(newQty);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      executeUpdate(cartItemId, newQty, cart.id);
    }, 800);
  };

  // ✅ Decrement - instant UI update
  const handleDecrement = async () => {
    if (!cartItemId || !cart?.id || displayQty <= 0) return;

    const newQty = displayQty - 1;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    setOptimisticQty(newQty);

    if (newQty === 0) {
      setPendingUpdate(true); // ✅ Mark as pending
      try {
        await removeItem(cartItemId, cart.id);
        setOptimisticQty(null);
        window.dispatchEvent(new Event("cartMutationComplete"));
      } catch (error) {
        console.error("Remove failed:", error);
        setOptimisticQty(null);
      } finally {
        setPendingUpdate(false); // ✅ Clear pending
      }
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      executeUpdate(cartItemId, newQty, cart.id);
    }, 800);
  };

  return (
    <div className="relative w-52 flex-shrink-0 rounded-lg border-2 border-[#03C777] bg-white p-4 shadow-sm transition-all hover:shadow-md">
      {offlineOnly ? (
        <div className="absolute left-0 top-3 z-10 rounded-r bg-red-600 px-3 py-1 text-xs font-bold text-white shadow-md">
          Offline Sales Only
        </div>
      ) : discount ? (
        <div className="absolute left-0 top-3 z-10 rounded-r bg-[linear-gradient(to_right,#24FEA5,#01DA82)] px-3 py-1 text-sm font-bold text-[#00151C] shadow-md">
          {discount}%
        </div>
      ) : null}

      <div className="flex h-36 items-center justify-center bg-white">
        <img
          src={image}
          alt={name}
          className="max-h-full max-w-full object-contain"
        />
      </div>

      <h3
        className="mt-3 min-h-[3rem] text-md font-semibold leading-tight uppercase text-[#313739]"
        title={name}
      >
        {truncateText(name, 32)}
      </h3>

      <div className="mt-2 text-md text-[#797979]">
        MRP <span className="line-through">₹ {mrp}</span>
      </div>

      <div className="mt-1 text-md font-semibold text-[#313739]">
        *Offer Price <span className="text-lg">₹ {offerPrice}</span>
      </div>

      {displayQty > 0 ? (
        <div className="mt-3 flex items-center justify-between rounded-lg border border-[#03C777] px-8 py-1">
          <button
            onClick={handleDecrement}
            disabled={offlineOnly || displayQty <= 0}
            className={`flex h-7 w-7 items-center font-bold justify-center rounded-full text-white transition-transform active:scale-95 ${
              offlineOnly || displayQty <= 0
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#03C777] cursor-pointer"
            }`}
          >
            −
          </button>

          <span className="text-sm text-[#000] font-bold min-w-[2rem] text-center">
            {displayQty}
          </span>

          <button
            onClick={handleIncrement}
            disabled={offlineOnly}
            className={`flex h-7 w-7 items-center font-bold justify-center rounded-full text-white transition-transform active:scale-95 ${
              offlineOnly
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#03C777] cursor-pointer"
            }`}
          >
            +
          </button>
        </div>
      ) : (
        <button
          onClick={handleAddFirstTime}
          disabled={offlineOnly || isAddingFirstTime}
          className={`mt-3 w-full rounded-lg py-2.5 text-sm font-bold text-white transition-transform flex items-center justify-center gap-2 ${
            offlineOnly || isAddingFirstTime
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] cursor-pointer active:scale-95"
          }`}
        >
          {offlineOnly ? (
            "Not For Sale"
          ) : isAddingFirstTime ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Adding...
            </>
          ) : (
            "Add to Cart"
          )}
        </button>
      )}
    </div>
  );
}
