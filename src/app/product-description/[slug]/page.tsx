import ProductDescription from "@/components/description/ProductDescription";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductDescriptionPage({ params }: PageProps) {
  const { slug } = await params;

  return <ProductDescription slug={slug} />;
}
