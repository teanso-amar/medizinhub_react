import { NextRequest, NextResponse } from "next/server";
import { print } from "@apollo/client/utilities";
import { GENERATE_CUSTOMER_TOKEN } from "@/graphql/mutations/auth";

const MAGENTO_GRAPHQL_URL = process.env.NEXT_PUBLIC_MAGENTO_GRAPHQL!;
const DEFAULT_PASSWORD = process.env.NEXT_PUBLIC_DEFAULT_USER_PASSWORD!; 

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required" },
        { status: 400 }
      );
    }

    console.log("🔑 Generating token for:", email);

    const response = await fetch(MAGENTO_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: print(GENERATE_CUSTOMER_TOKEN),
        variables: {
          email,
          password: DEFAULT_PASSWORD,
        },
      }),
    });

    const result = await response.json();

    console.log("📡 Magento token response:", result);

    if (result.errors?.length) {
      console.error("❌ Token generation errors:", result.errors);
      return NextResponse.json(
        { success: false, message: result.errors[0]?.message || "Authentication failed" },
        { status: 401 }
      );
    }

    const token = result.data?.generateCustomerToken?.token;

    if (!token) {
      console.error("❌ No token in response");
      return NextResponse.json(
        { success: false, message: "Token generation failed" },
        { status: 400 }
      );
    }

    console.log("✅ Token generated successfully");

    const res = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    res.cookies.set({
      name: "authToken",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    return res;
  } catch (error: any) {
    console.error("💥 Token generation error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}