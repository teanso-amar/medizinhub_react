import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const authToken = request.cookies.get('authToken')?.value;
  const { pathname } = request.nextUrl;

  // Protected routes
  const protectedRoutes = ['/account', '/orders', '/checkout','/cart'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // If there's an auth token, verify and get user data
  if (authToken) {
    try {
      // Verify token with your API
      const verifyResponse = await fetch(`${request.nextUrl.origin}/api/auth/verify`, {
        method: 'GET',
        headers: {
          Cookie: `authToken=${authToken}`,
        },
      });

      if (verifyResponse.ok) {
        const data = await verifyResponse.json();
        
        if (data.authenticated && data.customer) {
          const { firstname, lastname } = data.customer;
          const fullName = `${firstname} ${lastname}`.trim();
          
          // ✅ Add user data to request headers (for Header component)
          const requestHeaders = new Headers(request.headers);
          requestHeaders.set('x-user-name', fullName);
          requestHeaders.set('x-user-authenticated', 'true');
          
          return NextResponse.next({
            request: {
              headers: requestHeaders,
            },
          });
        }
      }
      
      // Token invalid - handle protected routes
      if (isProtectedRoute) {
        const response = NextResponse.redirect(new URL('/', request.url));
        clearAuthCookies(response);
        return response;
      }
    } catch (error) {
      console.error('Middleware auth check failed:', error);
      
      // On error, redirect protected routes
      if (isProtectedRoute) {
        const response = NextResponse.redirect(new URL('/', request.url));
        clearAuthCookies(response);
        return response;
      }
    }
  } else if (isProtectedRoute) {
    // No token and accessing protected route
    const response = NextResponse.redirect(new URL('/', request.url));
    clearAuthCookies(response);
    return response;
  }

  return NextResponse.next();
}

// Helper function to clear auth cookies
function clearAuthCookies(response: NextResponse) {
  response.cookies.set({
    name: 'authToken',
    value: '',
    maxAge: 0,
    path: '/',
  });
  
  response.cookies.set({
    name: 'rememberMe',
    value: '',
    maxAge: 0,
    path: '/',
  });
}

export const config = {
  matcher: [
    '/account/:path*',
    '/orders/:path*',
    '/checkout/:path*',
    '/', // Add homepage to check auth on all pages
    '/((?!api|_next/static|_next/image|favicon.ico).*)', // All pages except API/static
  ],
};