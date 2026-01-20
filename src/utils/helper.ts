// Format Time offer timer HH:MM:SS
export const formatTime = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));

  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
};

// To Calculate discounted percentage by orginal price
 export const discountPercentage = (
    discountedPrice: number,
    originalPrice: number,
  ) => {
    return Math.round(
      ((originalPrice - discountedPrice) / originalPrice) * 100,
    );
  };

  //To Calculate dicounted price 
 export const getDiscountedPrice = (regularPrice: number, specialPrice?: number) => {
    if (specialPrice) {
      // 11% discount on special price
      return +(specialPrice * (1 - 0.11)).toFixed(2);
    } else {
      // 12% discount on regular price
      return +(regularPrice * (1 - 0.12)).toFixed(2);
    }
  };
