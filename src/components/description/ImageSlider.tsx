"use client";

import React from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperType } from "swiper";
import { Autoplay } from "swiper/modules";
import "swiper/css";

export type SliderImage = {
  url: string;
  alt?: string;
};

export type ImageSliderProps = {
  images: SliderImage[];

  /* Image size */
  width?: number;
  height?: number;

  /* Slider behavior */
  slidesPerView?: number;
  loop?: boolean;

  /* Autoplay */
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;

  /* Styling */
  imageClassName?: string;
  containerClassName?: string;

  /* Performance */
  priorityIndex?: number;
  onSwiper?: (swiper: SwiperType) => void;
  /* Events (for zoom, sync, etc.) */
  onSlideChange?: (index: number) => void;
  onImageMouseEnter?: () => void;
  onImageMouseLeave?: () => void;
  onImageMouseMove?: (e: React.MouseEvent<HTMLImageElement>) => void;
};

export default function ImageSlider({
  images,

  width = 320,
  height = 320,

  slidesPerView = 1,
  loop = true,
  onSwiper,
  autoplay = true,
  autoplayDelay = 3000,
  pauseOnHover = true,

  imageClassName = "object-contain",
  containerClassName = "",

  priorityIndex = 0,

  onSlideChange,
  onImageMouseEnter,
  onImageMouseLeave,
  onImageMouseMove,
}: ImageSliderProps) {
  if (images.length === 0) return null;

  return (
    <div className={`relative w-full h-full ${containerClassName}`}>
      <Swiper
        onSwiper={(swiper) => onSwiper?.(swiper)}
        modules={autoplay ? [Autoplay] : []}
        slidesPerView={slidesPerView}
        loop={loop}
        onSlideChange={(swiper) => onSlideChange?.(swiper.realIndex)}
        autoplay={
          autoplay
            ? {
                delay: autoplayDelay,
                disableOnInteraction: false,
                pauseOnMouseEnter: pauseOnHover,
              }
            : false
        }
        className="w-full h-full"
      >
        {images.map((image, index) => (
          <SwiperSlide key={index}>
            <div className="flex items-center justify-center w-full h-full">
              <Image
                src={image.url}
                alt={image.alt ?? `Slide ${index + 1}`}
                width={width}
                height={height}
                priority={index === priorityIndex}
                className={`${imageClassName} cursor-crosshair`}
                onMouseEnter={onImageMouseEnter}
                onMouseLeave={onImageMouseLeave}
                onMouseMove={onImageMouseMove}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
