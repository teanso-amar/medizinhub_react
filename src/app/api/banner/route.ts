import { NextResponse } from "next/server";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function GET() {
  try {
    const response = await fetch(
      `${BASE_URL}/rest/V1/bannerslider/banner?category=0`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        next: { revalidate: 300 } 
      }
    );

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json(data, {
      status: 200,
    });
  } catch (error) {
    console.error("Banner API Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch banners", error: String(error) },
      { status: 500 }
    );
  }
}