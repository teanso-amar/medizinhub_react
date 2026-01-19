import { NextRequest, NextResponse } from "next/server";

const MAGENTO_GRAPHQL_URL = process.env.NEXT_PUBLIC_MAGENTO_GRAPHQL!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    
    // ✅ Get auth token from HttpOnly cookie
    const authToken = req.cookies.get("authToken")?.value;

    // ✅ Build headers for Magento request
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    // ✅ Add Authorization header if token exists
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    // Forward request to Magento
    const response = await fetch(MAGENTO_GRAPHQL_URL, {
      method: "POST",
      headers,
      body,
    });

    const data = await response.json();

    // Return Magento response
    return NextResponse.json(data, {
      status: response.status,
    });
    
  } catch (error: any) {
    console.error("GraphQL proxy error:", error);
    return NextResponse.json(
      { 
        errors: [{ 
          message: error.message || "Internal server error" 
        }] 
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json(
    { message: "GraphQL endpoint. Use POST requests." },
    { status: 405 }
  );
}

