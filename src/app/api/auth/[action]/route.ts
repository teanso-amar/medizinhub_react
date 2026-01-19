import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// Mapping of actions to Magento endpoints
const ENDPOINT_MAP: Record<string, string> = {
  sendotp: "/rest/V1/otplogin/sendotp",
  verifyotp: "/rest/V1/otplogin/verifyotp",
  register: "/rest/V1/customer/mobile/register",
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  try {
    const { action } = await params;
    
    // Get the corresponding endpoint
    const endpoint = ENDPOINT_MAP[action];
    
    if (!endpoint) {
      return NextResponse.json(
        { message: "Invalid action" },
        { status: 400 }
      );
    }

    const body = await req.json();

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { message: "Request failed" },
      { status: 500 }
    );
  }
}