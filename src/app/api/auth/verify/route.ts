import { NextRequest, NextResponse } from "next/server";
import { print } from "@apollo/client/utilities";
import { GET_CUSTOMER_INFO } from "@/graphql/queries/customer";

const MAGENTO_GRAPHQL_URL = process.env.NEXT_PUBLIC_MAGENTO_GRAPHQL!;

export async function GET(req: NextRequest) {
  const authToken = req.cookies.get("authToken")?.value;

  if (!authToken) {
    return NextResponse.json({
      authenticated: false,
      customer: null,
    });
  }

  try {
    const response = await fetch(MAGENTO_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        query: print(GET_CUSTOMER_INFO), // ✅ Use imported query
      }),
    });

    const result = await response.json();

    if (result.errors || !result.data?.customer) {
      return NextResponse.json({
        authenticated: false,
        customer: null,
      });
    }

    return NextResponse.json({
      authenticated: true,
      customer: result.data.customer,
    });
  } catch (error) {
    console.error("Auth verification error:", error);

    return NextResponse.json(
      {
        authenticated: false,
        customer: null,
      },
      { status: 500 }
    );
  }
}