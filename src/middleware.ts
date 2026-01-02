import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTokenEdge } from '@/lib/auth-edge';

// Korunan rotalar

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Static files ve next internal dosyalarını yoksay
    if (pathname.startsWith('/_next') || pathname.startsWith('/static') || pathname.includes('.')) {
        return NextResponse.next();
    }

    // Public rotalar (Whitelist)
    const publicPaths = ['/login', '/register', '/api/auth'];
    const isPublic = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'));

    if (isPublic) {
        return NextResponse.next();
    }

    // Geri kalan her yer (Dahil: / ) korumalıdır
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
        if (pathname.startsWith('/api')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const url = request.nextUrl.clone();
        url.pathname = '/login';
        url.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(url);
    }

    const payload = await verifyTokenEdge(token);

    if (!payload) {
        if (pathname.startsWith('/api')) {
            return NextResponse.json({ error: 'Invalid Token' }, { status: 401 });
        }
        const url = request.nextUrl.clone();
        url.pathname = '/login';
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
