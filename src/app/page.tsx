import BestSellingProducts from "@/features/products/BestSellingProducts";
import LabTestComboSection from '@/features/LabTestComboSection';
import HeroDoctorSection from '@/features/HeroDoctorSection';

export default function Page() {
  return (
    <>
     <HeroDoctorSection />
      <BestSellingProducts 
        categoryId="34" 
        title="Best-Selling Products" 
        subtitle="Most Loved, Highly Trusted" 
      />

      <BestSellingProducts 
        categoryId="24" 
        title="Medical Accessories" 
        subtitle="Handpicked Just For You" 
      />
      <LabTestComboSection />

    </>
  );
}
