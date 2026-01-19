"use client";

import React, { useState, useEffect } from 'react';
import Image from "next/image";


interface BannerSlide {
  name: string;
  image_url: string;
  sort_order: string;
}

const SLIDE_DURATION = 5000; // 5 seconds

const HeroDoctorSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState<BannerSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [slideProgress, setSlideProgress] = useState(0);


  // Fetch banners from API
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await fetch('/api/banner');
        
        if (!response.ok) {
          setIsLoading(false);
          return;
        }
        
        const data = await response.json();
        
        // Sort by sort_order
        const sortedData = data.sort((a: BannerSlide, b: BannerSlide) => 
          parseInt(a.sort_order) - parseInt(b.sort_order)
        );
        
        setSlides(sortedData);
      } catch (err) {
        console.error('Error fetching banners:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBanners();
  }, []);

  // Auto slide with progress
  // Auto slide with progress
useEffect(() => {
  if (slides.length === 0) return;
  
  const progressInterval = setInterval(() => {
    setSlideProgress((prev) => {
      const newProgress = prev + (100 / (SLIDE_DURATION / 50));
      
      // When progress reaches or exceeds 100%
      if (newProgress >= 100) {
        return 100; // Cap at 100%
      }
      
      return newProgress;
    });
  }, 50);
  
  // Separate timer for slide transition
  const slideTimer = setTimeout(() => {
    setCurrentSlide((current) => (current + 1) % slides.length);
    setSlideProgress(0); // Reset progress after slide changes
  }, SLIDE_DURATION);
  
  return () => {
    clearInterval(progressInterval);
    clearTimeout(slideTimer);
  };
}, [slides.length, currentSlide]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setSlideProgress(0);
  };

  return (
    <>
      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
      
      <section className="relative">
      {/* Hero Slider with Skeleton */}
      <div className="relative overflow-hidden bg-white">
        {isLoading ? (
          // Skeleton Loader for Banner with shimmer effect
          <div className="w-full">
            <div className="w-full h-[311px] md:h-[311px] bg-[#D9D9D9] relative overflow-hidden">
              {/* Animated shimmer effect */}
              <div className="absolute inset-0 -translate-x-full bg-shimmer bg-shimmer-size animate-[shimmer_1.2s_linear_infinite]"></div>       
              <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="h-8 w-48 bg-gray-400/80 rounded mx-auto"></div>
                  <div className="h-4 w-64 bg-gray-400/60 rounded mx-auto"></div>
                </div>
              </div>
            </div>
          </div>
        ) : slides.length > 0 ? (
          // Actual Banner Slides
          slides.map((slide, index) => (
            <div
              key={slide.sort_order}
              className={`transition-all duration-700 ease-in-out ${
                index === currentSlide ? 'opacity-100' : 'opacity-0 absolute inset-0'
              }`}
            >
              <div className="w-full relative">
                <img
                  src={slide.image_url}
                  alt={slide.name}
                  className="w-full h-auto object-cover"
                  loading={index === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/1920x500?text=' + encodeURIComponent(slide.name);
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          // Fallback if no banners
          <div className="w-full h-[311px] md:h-[311px] bg-gray-100 flex items-center justify-center">
            <p className="text-gray-500">No banners available</p>
          </div>
        )}
      </div>

      {/* Slide Indicators with Progress Bar */}
      {isLoading ? (
        <div className="flex justify-center gap-3 py-3 bg-white">
          {[1, 2, 3, 4].map((_, index) => (
            <div
              key={index}
              className="w-8 h-1 mt-4 bg-gray-300 rounded-full animate-pulse"
            />
          ))}
        </div>
      ) : (
        slides.length > 1 && (
          <div className="flex justify-center gap-3 py-6 bg-white">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className="relative group"
                aria-label={`Go to slide ${index + 1}`}
              >
                {index === currentSlide ? (
                  // Active indicator with progress bar
                  <div className="relative w-10 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="absolute top-0 left-0 h-full bg-black rounded-full transition-all duration-100 ease-linear"
                      style={{ width: `${slideProgress}%` }}
                    ></div>
                  </div>
                ) : (
                  // Inactive indicator
                  <div className="w-10 h-1 bg-gray-200 rounded-full group-hover:bg-cyan-300 transition-colors duration-200"></div>
                )}
              </button>
            ))}
          </div>
        )
      )}

      {/* Bottom Cards Section */}
      <div className="container mx-auto sm:px-6 lg:px-8 max-w-[1200px] px-8 py-8 ">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quick Order with Prescription Card */}
          <div className="bg-[#FBE7D0] rounded-md p-4 flex items-center gap-6 shadow-md hover:shadow-lg transition">
            <div className="flex-shrink-0">
              <Image
                src="/images/prescription_image.svg"
                alt="Book Doctor"
                width={96}
                height={96}
                className="object-contain"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-[#003827] mb-2">
                Quick order with Prescription
              </h3>
              <p className="text-[#004D36] mb-4">
                Quick Orders! Quick Relief! just a Click Away
              </p>
              <button className="bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg transition-all duration-200 transform active:scale-95">
                Upload Prescription
              </button>
            </div>
          </div>

          {/* Don't have prescription Card */}
          <div className="bg-[#CCFFF0] rounded-md p-4 flex items-center gap-6 shadow-md hover:shadow-lg transition">
            <div className="flex-shrink-0">
              <Image
                src="/images/doctor_consult.svg"
                alt="Prescription"
                width={96}
                height={96}
                className="object-contain"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-[#003827] mb-2">
                Don't have prescription? Book Doctor
              </h3>
              <p className="text-[#1B610E] mb-4">
                No Prescription? No Problem! Consult a Doctor Instantly!
              </p>
              <button className="bg-[linear-gradient(to_right,#03C777_57%,#01A462_99%)] hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg transition-all duration-200 transform active:scale-95">
                Book My Doctor
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
};

export default HeroDoctorSection;