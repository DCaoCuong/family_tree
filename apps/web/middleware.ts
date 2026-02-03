import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
    const hostname = request.headers.get('host') || '';
    const url = request.nextUrl.clone();

    // Get subdomain (e.g., ho-nguyen from ho-nguyen.giapha.vn)
    const subdomain = hostname.split('.')[0];

    // Skip for main domain, localhost, and static files
    const isMainDomain = hostname === 'giapha.vn' || hostname === 'www.giapha.vn';
    const isLocalhost = hostname.includes('localhost') || hostname.includes('127.0.0.1');
    const isStaticPath = url.pathname.startsWith('/_next') ||
        url.pathname.startsWith('/api') ||
        url.pathname.includes('.');

    if (isMainDomain || isStaticPath) {
        return NextResponse.next();
    }

    // For localhost development with subdomain testing
    // Add to hosts: 127.0.0.1 ho-nguyen.localhost
    if (isLocalhost && subdomain !== 'localhost' && subdomain !== '127') {
        // Rewrite to tenant-specific route
        url.pathname = `/tenant/${subdomain}${url.pathname}`;
        return NextResponse.rewrite(url);
    }

    // Production subdomain handling
    if (!isLocalhost && subdomain !== 'www' && subdomain !== 'giapha') {
        url.pathname = `/tenant/${subdomain}${url.pathname}`;
        return NextResponse.rewrite(url);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
