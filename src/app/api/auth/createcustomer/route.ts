import { NextRequest, NextResponse } from "next/server";
import { print } from "@apollo/client/utilities";
import { CREATE_CUSTOMER } from "@/graphql/mutations/auth";

const MAGENTO_GRAPHQL_URL = process.env.NEXT_PUBLIC_MAGENTO_GRAPHQL!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    console.log("📥 Received body:", body);
    
    const { firstname, lastname, email, password, mobile_number } = body;

    console.log("🔍 Extracted fields:", {
      firstname,
      lastname,
      email,
      hasPassword: !!password,
      mobile_number,
    });

    const missingFields = [];
    if (!firstname) missingFields.push("firstname");
    if (!lastname) missingFields.push("lastname");
    if (!email) missingFields.push("email");
    if (!password) missingFields.push("password");
    if (!mobile_number) missingFields.push("mobile_number");

    if (missingFields.length > 0) {
      console.error("❌ Missing fields:", missingFields);
      return NextResponse.json(
        { message: `Missing fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    console.log("✅ All fields validated, calling Magento GraphQL...");
    console.log("🌐 GraphQL URL:", MAGENTO_GRAPHQL_URL);

    const response = await fetch(MAGENTO_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: print(CREATE_CUSTOMER),
        variables: {
          firstname,
          lastname,
          email,
          password,
          mobile_number,
        },
      }),
    });

    // ✅ CHECK RESPONSE STATUS
    console.log("📡 Response status:", response.status);
    console.log("📡 Response headers:", Object.fromEntries(response.headers.entries()));

    // ✅ GET RAW TEXT FIRST
    const responseText = await response.text();
    console.log("📄 Raw response:", responseText.substring(0, 500)); // First 500 chars

    // ✅ TRY TO PARSE JSON
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error("❌ JSON Parse Error:", parseError);
      console.error("❌ Response was:", responseText);
      return NextResponse.json(
        { message: "Invalid response from server. Please check server logs." },
        { status: 500 }
      );
    }

    console.log("📤 Parsed Magento response:", data);

    if (data.errors) {
      console.error("❌ Magento errors:", data.errors);
      return NextResponse.json(
        { message: data.errors[0]?.message || "Customer creation failed" },
        { status: 400 }
      );
    }

    if (data.data?.createCustomer?.customer) {
      console.log("✅ Customer created successfully");
      return NextResponse.json({
        customer: data.data.createCustomer.customer,
        success: true,
      });
    }

    return NextResponse.json(
      { message: "Customer creation failed" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("💥 Customer creation error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}