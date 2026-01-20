"use client";

import { useQuery } from "@apollo/client/react";
import ProductCard from "../ProductCard";
import { SEARCH_PRODUCTS } from "@/graphql/queries/searchProducts";

type SearchResultProps = {
  query: string;
};

type Product = {
  sku: string;
  name: string;
  special_price: number | null;
  not_for_online_sale: number | null;
  price_range: {
    minimum_price: {
      regular_price: {
        value: number;
      };
    };
  };
  small_image?: {
    url: string;
  };
};

type SearchProductsResponse = {
  products: {
    items: Product[];
  };
};

export default function SearchResult({ query }: SearchResultProps) {
  const trimmedQuery = query.trim();
  const isValidQuery = trimmedQuery.length >= 2;
  console.log(query);
  const { data, loading, error } = useQuery<SearchProductsResponse>(
    SEARCH_PRODUCTS,
    {
      variables: {
        search: trimmedQuery,
        pageSize: 20,
        currentPage: 1,
      },
      skip: !isValidQuery,
      fetchPolicy: "network-only",
    },
  );

  if (loading) {
    return <p>Loading products…</p>;
  }

  if (error) {
    return <p>Something went wrong</p>;
  }

  const products = data?.products?.items ?? [];

  if (!products.length) {
    return <p>No products found</p>;
  }

  return (
    <section className="bg-linear-to-b from-gray-50 to-white pt-5 pb-10">
      <div className="container mx-auto px-8 sm:px-6 lg:px-8 max-w-300 text-[#333333]">
        <h1 className="text-xl font-semibold">Search Results for “{query}”</h1>
        <div className="grid grid-cols-12 mt-6 ">
          <div className="col-span-3"></div>
          <div className="col-span-9 grid grid-cols-4 gap-10">
            {products.map((item) => {
              const mrp = item.price_range.minimum_price.regular_price.value;
              const offerPrice = item.special_price ?? mrp;
              const discount =
                item.special_price != null
                  ? Math.round(((mrp - offerPrice) / mrp) * 100)
                  : 0;

              return (
                <ProductCard
                  key={item.sku}
                  sku={item.sku}
                  name={item.name}
                  image={item?.small_image?.url}
                  mrp={mrp}
                  offerPrice={offerPrice}
                  discount={discount}
                  offlineOnly={!!item?.not_for_online_sale}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
