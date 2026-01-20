import { NextRequest, NextResponse } from "next/server";
import { print } from "@apollo/client/utilities";
import { GET_SINGLE_PRODUCT } from "@/graphql/queries/productDescription";

const MAGENTO_GRAPHQL_URL = process.env.NEXT_PUBLIC_MAGENTO_GRAPHQL!;

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const params = await context.params;
  const slug = params.slug;
const authToken = req.cookies.get("authToken")?.value;
  try {
    const response = await fetch(MAGENTO_GRAPHQL_URL, {
      method: "POST",
      headers: {
    "Content-Type": "application/json",
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
  },
      body: JSON.stringify({
        query: print(GET_SINGLE_PRODUCT),
        variables: { urlKey: slug },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Magento service unavailable" }, { status: 502 });
    }

    const result = await response.json();

    if (result.errors) {
      return NextResponse.json({ error: "Failed to fetch product" }, { status: 400 });
    }

    const product = result.data?.products?.items?.[0];

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Product API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
