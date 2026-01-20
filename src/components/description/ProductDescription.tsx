"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import ImageSlider from "./ImageSlider";
import { useAddToCart } from "@/hooks/useAddToCart";
import { CouponSidebar } from "./CouponSidebar";
import { useOfferTimer } from "@/hooks/useOfferTimer";
import {
  discountPercentage,
  formatTime,
  getDiscountedPrice,
} from "@/utils/helper";

type DescriptionProps = {
  slug: string;
};

// Single simplified type for the product response
type Product = {
  id: string;
  sku: string;
  name: string;
  type_id: string;
  url_key: string;
  special_price?: number | null;
  stock_status: string;
  quantity_contents?: string | null;
  salable_quantity?: number | null;
  not_for_online_sale?: number | null;
  category_check?: boolean | null;
  prescription_check?: boolean | null;
  cart_status?: {
    is_in_cart: boolean | null;
    quantity: number | null;
  };
  price_range?: {
    minimum_price?: {
      regular_price?: {
        value?: number;
        currency?: string;
      };
    };
  };
  image?: { url?: string };
  media_gallery?: { url?: string; label?: string }[];
  mhb_custom_attributes?: {
    attribute_code: string;
    label: string;
    value: any;
  }[];
  description?: { html?: string };
  product_details?: string;
  uses_of_product?: string;
  direction_for_use?: string;
  safety_advices?: string;
};

type SliderImage = {
  url: string;
  alt?: string;
};

const ProductDescription = ({ slug }: DescriptionProps) => {

  // States declaration..
  const [quantity, setQuantity] = useState<number>(1);
  const [ , setCartQty] = useState<number | null>(null);
  const [isCouponOpen, setIsCouponOpen] = useState<boolean>(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomVisible, setIsZoomVisible] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

  // Use Ref
  const swiperRef = useRef<SwiperType | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);

  // Use Hooks
  const { addToCart, isAddingToCart } = useAddToCart();

  // Fetch Product api
  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/product/${slug}`);

        if (!res.ok) {
          throw new Error("Failed to fetch product");
        }
        const data = await res.json();
        setProduct(data.product);
        if (data.product?.cart_status?.is_in_cart) {
          setQuantity(data.product.cart_status.quantity as StripCount);
        } else {
          setQuantity(1);
        }
      } catch (err) {
        console.warn("Unable to load product", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [slug]);

  // Varaible for Common Conditions used in Product Description
  const isNotForSale = product?.not_for_online_sale === 217;
  const isInCart = product?.cart_status?.is_in_cart === true;
  const isDisabled = isNotForSale || isAddingToCart;
  const salableQty = Number(product?.salable_quantity ?? 0);
  const maxQty = Math.min(salableQty);
    const category =
      product?.mhb_custom_attributes?.find(
        (item: any) => item.attribute_code === "category_check",
      )?.value ?? "N/A";

  // Cart Handling Api calling function
  const handleAddToCart = async () => {
    if (isAddingToCart) return;
    if (!product?.sku) {
      console.error("SKU is missing");
      return;
    }

    try {
      const result = await addToCart(product.sku, quantity);
      console.log(result);
      if (result && product.cart_status) {
        setProduct((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            cart_status: {
              is_in_cart: true,
              quantity: prev.cart_status?.quantity ?? quantity,
            },
          };
        });
      }
      console.log("Add to cart response:", result);
    } catch (error) {
      console.error("Add failed:", error);
    }
  };

  // Cart handling condition local only if salable quantity met
  const handleCart = () => {
    if (isInCart) {
      return;
    }
    if (quantity > salableQty) {
      alert("Quantoty not met");
      return;
    }
    handleAddToCart();
  };

  // funtion call for images slider
  const sliderImages: SliderImage[] = useMemo(() => {
    return (
      product?.media_gallery
        ?.filter((img): img is { url: string } => Boolean(img?.url))
        .map((img) => ({
          url: img.url,
          alt: product?.name ?? "Product image",
        })) ?? []
    );
  }, [product]);

  // Click for Preview Funcationality
  const handleThumbnailClick = useCallback((index: number) => {
    if (!swiperRef.current) return;

    swiperRef.current.slideToLoop(index);
    setActiveIndex(index);
  }, []);

  // Hover for Zoom Funcationality
  const handleImageMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  };

// function to store active index of image
  const handleSlideChange = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  // funcation to swiper slider
  const handleSwiper = useCallback((swiper: SwiperType) => {
    swiperRef.current = swiper;
  }, []);


  // Inline Sub-Component for offerTime
  const OfferTimer = () => {
    const [, setTick] = useState(0);
    const timeRef = useOfferTimer(2);

    useEffect(() => {
      const id = setInterval(() => setTick((t) => t + 1), 1000);
      return () => clearInterval(id);
    }, []);

    return <span>{formatTime(timeRef.current)}</span>;
  };

  if (loading) return <div>Loading product…</div>;
  // if (error) return <div>Failed to load product</div>

  return (
    <section className="bg-linear-to-b from-gray-50 to-white py-10">
      <div className="container mx-auto px-8 sm:px-6 lg:px-8 max-w-300 text-[#333333]">
        {/* Product Details Card */}
        <div className="grid grid-cols-12 gap-6   mt-8 ">
          <div className="col-span-12 md:col-span-6 h-full ">
            <div className="grid grid-cols-12 gap-3">
              {/* small and preview images   */}
              <div className="col-span-12 md:col-span-2 flex flex-row md:flex-col  gap-8 md:h-108.75 ">
                {product?.media_gallery?.map((image, index) => (
                  <div
                    key={index}
                    className={`relative w-full h-[77px] bg-[#ebebeb] cursor-pointer border-2 ${
                      activeIndex === index
                        ? "border-[#03c777]"
                        : "border-transparent"
                    }`}
                    onClick={() => handleThumbnailClick(index)}
                  >
                    <Image
                      src={image?.url ?? ""}
                      alt={image.label || `Image ${index + 1}`}
                      fill
                      className="object-contain rounded"
                      priority={index === 0}
                    />
                  </div>
                ))}
              </div>
              {/* Big Image */}
              <div
                ref={imageRef}
                className="shadow-[0px_8px_18.71px_0px_#00739B26] md:col-span-10 rounded-lg"
              >
                <ImageSlider
                  images={sliderImages}
                  autoplay
                  autoplayDelay={2500}
                  pauseOnHover
                  onSlideChange={handleSlideChange}
                  onSwiper={handleSwiper}
                  onImageMouseEnter={() => setIsZoomVisible(true)}
                  onImageMouseLeave={() => setIsZoomVisible(false)}
                  onImageMouseMove={handleImageMouseMove}
                />
              </div>
            </div>
            {/* Content to Show */}
            <div className=" mt-10">
              {/* Description */}
              <div>
                <h2 className="text-xl font-semibold">Description</h2>
                <p className="mt-3  text-justify">
                  {product?.description?.html}
                </p>
              </div>
              {/* Note:  */}
              <div className="bg-[#e7f5f7] text-base rounded-lg flex items-center gap-1 pl-4 pr-5 py-2 w-fit mt-3">
                <Image
                  src="/images/description/note-safety.svg"
                  alt="safety-packing"
                  width={20}
                  height={20}
                />
                <span className="font-medium">
                  All the items have been securely packed and stored
                </span>
              </div>
              {/* Product Details */}
              <div className="mt-6">
                <h2 className="text-xl font-semibold">Product Details</h2>
                <p className="mt-3 text-justify">{product?.product_details}</p>
              </div>
              {/* Product Details */}
              <div className="mt-6">
                <h2 className="text-xl font-semibold">Usage of Product</h2>
                <p className="mt-3 text-justify">{product?.uses_of_product}</p>
              </div>
              {/* Product Details */}
              <div className="mt-6">
                <h2 className="text-xl font-semibold">Direction of Use</h2>
                <p className="mt-3  text-justify">
                  {product?.direction_for_use}
                </p>
              </div>
              {/* Product Details */}
              <div className="mt-6">
                <h2 className="text-xl font-semibold">Safety Advices</h2>
                <p className="mt-3 text-justify">{product?.safety_advices}</p>
              </div>
              {/* Product Details */}
              <div className="mt-4">
                <h2 className="text-lg font-medium text-[#868686]">
                  Disclaimer
                </h2>
                <p className="mt-1 text-sm text-[#868686]  text-justify">
                  The contents of this website are for informational purposes
                  only and not intended to be a substitute for professional
                  medical advice, diagnosis, or treatment. Please seek the
                  advice of a physician or other qualified health provider with
                  any questions you may have regarding a medical condition. Do
                  not disregard professional medical advice or delay in seeking
                  it because of something you have read on this website.
                </p>
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 shadow-[0px_8px_18.71px_0px_#00739B26] rounded-md sticky h-fit top-35 ">
            <div className="pt-7.5 pl-7.5 pb-10 pr-10 ">
              {isZoomVisible && (
                <div className="absolute inset-0 z-10 bg-white shadow-xl">
                  <div
                    className="w-full h-full bg-no-repeat"
                    style={{
                      backgroundImage: `url(${sliderImages[activeIndex]?.url})`,
                      backgroundSize: "200%",
                      backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                    }}
                  />
                </div>
              )}

              <div>
                <h2 className="text-[24px] capitalize font-semibold line-clamp-2 md:line-clamp-1 max-w-112">
                  {product?.name}
                </h2>
                {/* Manufactures name */}
                <p className="text-base font-normal mt-3">
                  {" "}
                  Manufacture:{" "}
                  <span className="font-medium text-[#03c777]">
                    {product?.mhb_custom_attributes?.find(
                      (item) => item.attribute_code === "manufacturer",
                    )?.value ?? "N/A"}
                  </span>
                </p>

                {/* Prices and discount */}
                <div className="mt-4 w-full">
                  <div className="flex  items-center  gap-3">
                    {/* Price Section */}
                    <div className="flex items-center gap-3">
                      {product?.special_price ? (
                        <>
                          <span className="text-3xl/7 font-semibold text-[#000000] sm:text-4xl">
                            ₹{product.special_price}
                          </span>

                          <span className="text-lg line-through text-[#818d92] sm:text-2xl ml-2">
                            ₹
                            {
                              product?.price_range?.minimum_price?.regular_price
                                ?.value
                            }
                          </span>
                        </>
                      ) : (
                        <span className="text-3xl/7 font-semibold text-[#000000] sm:text-4xl">
                          {product?.price_range?.minimum_price?.regular_price
                            ?.value
                            ? `₹${product.price_range.minimum_price.regular_price.value}`
                            : "N/A"}
                        </span>
                      )}
                    </div>

                    {/* Discount Badge */}
                    {product?.special_price &&
                      product?.price_range?.minimum_price?.regular_price
                        ?.value && (
                        <div className="flex items-center gap-1  px-2 py-1">
                          <Image
                            src="/images/description/percentage.svg"
                            alt="Discount"
                            width={32}
                            height={32}
                          />
                          <span className="text-3xl font-semibold text-[#049B7E]">
                            {discountPercentage(
                              product?.special_price,
                              product?.price_range?.minimum_price?.regular_price
                                ?.value,
                            )}
                            % OFF
                          </span>
                        </div>
                      )}
                  </div>
                </div>

                {/* Offers */}
                <div className="flex items-center gap-7 mt-3">
                  {product?.price_range?.minimum_price?.regular_price
                    ?.value && (
                    <div className="pl-4 pr-5 py-1.5 border-2 text-black border-dashed cursor-pointer w-fit border-[#009b5d] rounded-md font-semibold text-xl bg-[#E7f5e5]">
                      <span className="font-semibold ">
                        Get @ ₹
                        {getDiscountedPrice(
                          product.price_range.minimum_price.regular_price.value,
                          product?.special_price,
                        )}
                      </span>
                    </div>
                  )}
                  <div
                    onClick={() => setIsCouponOpen(true)}
                    className="text-[#009b5d] font-semibold underline cursor-pointer"
                  >
                    View All Offers
                  </div>
                </div>
                {/* Other offers ends in */}
                <div className="flex gap-1 mt-3">
                  <Image
                    src="/images/description/offer-time.svg"
                    alt="offer"
                    width={20}
                    height={20}
                  />
                  <span className="text-[#00739B] font-semibold">
                    Offer ends in <OfferTimer />
                  </span>
                </div>
                {/* Quantity */}
                <div className="mt-5 flex items-center  gap-2">
                  <p className="bg-[#F1F9FE] rounded-lg py-2 px-4 text-[#000000] font-semibold">
                    Qty:
                  </p>
                  <div className=" pr-1 flex  items-center rounded-lg">
                    {category === "Strips" || category === "Bottles" ? (
                      <>
                        <div className="relative inline-block w-fit">
                          <select
                            value={quantity}
                            onChange={(e) =>
                              setQuantity(Number(e.target.value))
                            }
                            className="border-2 py-2 appearance-none border-[#03C777] cursor-pointer
             rounded-lg px-4 pr-10 focus:outline-none
             focus:ring-[#03C777] focus:border-[#03C777]"
                          >
                            {Array.from(
                              { length: Math.min(10, salableQty) },
                              (_, i) => i + 1,
                            ).map((num) => (
                              <option key={num} value={num}>
                                {num} {category.slice(0, -1)}
                                {num > 1 ? "s" : ""}
                              </option>
                            ))}
                          </select>

                          {/* Custom Icon */}
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#03C777]">
                            <Image
                              src="/images/description/dropdown-arrow-icon.svg"
                              alt="select quantity"
                              width={20}
                              height={20}
                            />
                          </span>
                        </div>

                        <div className="ml-3 text-[#808182] ">
                          {product?.mhb_custom_attributes?.find(
                            (item) =>
                              item.attribute_code === "quantity_contents",
                          )?.value ?? "N/A"}
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center space-x-2 mt-2">
                        <button
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          disabled={quantity <= 1}
                          className="px-3 py-1 bg-[#03c777] text-xl font-bold   text-[#fff] rounded disabled:opacity-50 cursor-pointer  "
                        >
                          -
                        </button>

                        <span className="px-2">{quantity}</span>

                        <button
                          onClick={() =>
                            setQuantity((q) => Math.min(maxQty, q + 1))
                          }
                          disabled={quantity >= maxQty}
                          className="px-3 py-1 bg-[#03c777] text-xl font-bold text-[#fff] rounded disabled:opacity-50 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {/* Add to Cart */}
                <div className="mt-6.5">
                  {product?.not_for_online_sale === 217 && (
                    <button
                      type="button"
                      className="text-base cursor-not-allowed bg-gray-400 rounded-lg text-[#ffffff] font-semibold px-10 py-4 w-83.25"
                      disabled
                    >
                      Not for Sale
                    </button>
                  )}

                  <button
                    type="button"
                    className={`text-base rounded-lg text-[#ffffff] font-semibold px-10 py-4 w-83.25 transition hover:scale-105  ${
                      product?.not_for_online_sale === 217
                        ? "opacity-20 cursor-not-allowed hidden"
                        : "bg-[linear-gradient(92deg,#03C777_11.69%,#01A462_102.33%)] cursor-pointer"
                    }`}
                    disabled={
                      product?.not_for_online_sale === 217 || isAddingToCart
                    }
                    onClick={handleCart}
                  >
                    {isAddingToCart
                      ? "Adding..."
                      : product?.cart_status?.is_in_cart
                        ? "View Cart"
                        : "Add to Cart"}
                  </button>
                </div>
              </div>
              {product?.mhb_custom_attributes?.find(
                (item) => item.attribute_code === "prescription_check",
              )?.value === "Yes" && (
                <div className="absolute top-7 right-7">
                  <div
                    className="p-2 bg-red-500 rounded-full"
                    title="Prescription required"
                  >
                    <Image
                      src="/images/description/prescription-icon.svg"
                      width={20}
                      height={20}
                      alt="prescription-required"
                      className=" "
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CouponSidebar
        isOpen={isCouponOpen}
        onClose={() => setIsCouponOpen(false)}
      />
    </section>
  );
};

export default ProductDescription;
