"use client";

import { X } from "lucide-react";
import { useCartSummary } from "@/hooks/useCartSummary";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

type CartDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, refetch } = useCartSummary(); // Remove loading
  const router = useRouter();

  // ✅ Silently refetch in background when drawer opens
  useEffect(() => {
    if (isOpen) {
      refetch(); // Background refresh, no loading state
    }
  }, [isOpen, refetch]);

  if (!isOpen) return null;

  const handleProceedToCart = () => {
    onClose();
    router.push("/cart");
  };

  return (
    <>
      <div className="fixed right-4 top-20 w-92 bg-[#E7F5FD] shadow-2xl z-50 rounded-lg border">
        <div className="flex items-center justify-between px-5 py-3">
          <h2 className="text-md font-semibold text-[#313739]">Order Summary</h2>
          <span className="text-[#313739] text-md font-semibold">
            {cart?.items?.length || 0} Item(s)
          </span>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-[#313739]" />
          </button>
        </div>

        <div className="px-5 py-1 max-h-64 overflow-y-auto">
          {!cart || cart.items.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">Your cart is empty</p>
          ) : (
            cart.items.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm py-1">
                <span className="text-[#313739] font-medium">{item.product.name}</span>
                <span className="text-[#313739] whitespace-nowrap ml-2">Qty: {item.quantity}</span>
              </div>
            ))
          )}
        </div>

        {cart && cart.items.length > 0 && (
          <div className="px-5 pb-5">
            <button
              onClick={handleProceedToCart}
              className="w-full bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] text-white font-semibold py-3 rounded-lg transition-transform active:scale-95 hover:shadow-lg"
            >
              Proceed To Cart
            </button>
          </div>
        )}
      </div>

      <div className="fixed inset-0 z-40" onClick={onClose} />
    </>
  );
}