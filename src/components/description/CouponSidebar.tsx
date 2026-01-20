"use client";

import { useCoupons } from "@/hooks/useCoupon";
import Image from "next/image";
import { toast } from "sonner";

type CouponSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};
type CopyResult = {
  success: boolean;
  error?: string;
};

export const CouponSidebar = ({ isOpen, onClose }: CouponSidebarProps) => {
  const { coupons, loading, error } = useCoupons();

  console.log("opned", isOpen);

  if (!isOpen) return null;

  if (loading) {
    return <div className="p-4">Loading coupons...</div>;
  }

  if (error || coupons.length === 0) {
    return <div className="p-4">No coupons available at the moment.</div>;
  }

  const formatDateText = (dateString?: string | null): string => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };
  const copyToClipboard = async (text?: string): Promise<CopyResult> => {
    if (!text) {
      return { success: false, error: "No text provided" };
    }

    if (typeof window === "undefined") {
      return { success: false, error: "Not running in browser" };
    }
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return { success: true };
      }
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();

      const successful = document.execCommand("copy");
      document.body.removeChild(textarea);

      return successful
        ? { success: true }
        : { success: false, error: "Copy command failed" };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  };

  const handleCopy = async (code: string) => {
    const success = await copyToClipboard(code);

    if (success) {
      toast.success("Copied to clipboard!");
    } else {
      toast.error("Copy failed");
    }
  };
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div onClick={onClose} className="fixed inset-0 bg-black/40 z-40" />
      )}

      {/* Right Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[483px] text-[#333333] bg-white z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <aside className="h-full ">
          {/* Header */}
          <div className="flex items-center justify-between border-b p-5">
            <h3 className="text-[21px] font-semibold text-gray-900 pr-7.5">
              Unlock discounts on medicines and save more with these coupons:
            </h3>

            <button
              onClick={onClose}
              className=" hover:text-black"
              aria-label="Close coupons"
            >
              ✕
            </button>
          </div>

          {/* Coupons list */}
          <div className="space-y-3 overflow-y-auto h-[calc(100%-60px)] pb-20 pt-5 px-5">
            {coupons.map((coupon: any) => (
              <div
                key={coupon.coupon_id}
                className="border border-[#e5e7eb] bg-[#fff] rounded-lg transition"
              >
                <p className="text-lg text-[#00739b] py-3 pl-10 pr-3 border-[#e5e7eb] border-b font-semibold">
                  {coupon.rule?.name} | Shop items Above ₹
                  {coupon?.rule?.condition_amount}
                </p>
                <div className="p-4 flex gap-3">
                  <div className="">
                    <Image
                      src={coupon?.rule?.coupon_image}
                      width={120}
                      height={120}
                      alt="discount"
                    />
                  </div>
                  <div className="flex flex-col gap-3 mt-5 ">
                    <div className="text-[12px] pl-3 text-black">
                      <li>{coupon?.rule?.description}</li>
                      <li>{coupon?.rule?.coupon_descriptions}</li>
                    </div>
                    <div className="text-[12px] ">
                      <p>
                        Expiry: {formatDateText(coupon?.rule?.to_date)} | Code:{" "}
                        <span
                          onClick={() => handleCopy(coupon.code)}
                          className="hover:font-semibold cursor-pointer"
                        >
                          {coupon.code}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
};
