// app/api/auth/refresh/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { print } from '@apollo/client/utilities';
import { GET_CUSTOMER } from '@/graphql/queries/customer';

const MAGENTO_GRAPHQL_URL = process.env.NEXT_PUBLIC_MAGENTO_GRAPHQL!;

export async function POST(req: NextRequest) {
  try {
    const authToken = req.cookies.get('authToken')?.value;

    if (!authToken) {
      return NextResponse.json(
        { success: false, needsLogin: true },
        { status: 401 }
      );
    }

    // Verify token is still valid
    const response = await fetch(MAGENTO_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        query: print(GET_CUSTOMER),
      }),
    });

    const result = await response.json();

    if (result.errors || !result.data?.customer) {
      // Token invalid - clear cookie
      const errorResponse = NextResponse.json(
        { success: false, needsLogin: true },
        { status: 401 }
      );

      errorResponse.cookies.set({
        name: 'authToken',
        value: '',
        maxAge: 0,
        path: '/',
      });

      return errorResponse;
    }

    // Token valid - refresh it (reset expiry)
    const rememberMe = req.cookies.get('rememberMe')?.value === 'true';
    const expiry = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;

    const successResponse = NextResponse.json({ success: true });

    successResponse.cookies.set({
      name: 'authToken',
      value: authToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: expiry, // ✅ Reset expiry
      path: '/',
    });

    return successResponse;

  } catch (error) {
    console.error('Token refresh error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}