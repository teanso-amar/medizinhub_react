"use client";

import { useQuery } from "@apollo/client/react";
import { GET_PRODUCTS } from "@/graphql/queries/products";

export default function ProductList() {
  const { data, loading, error } = useQuery(GET_PRODUCTS);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading products</p>;

  return (
    <ul>
      {data.products.items.map((item: any) => (
        <li key={item.uid}>{item.name}</li>
      ))}
    </ul>
  );
}
