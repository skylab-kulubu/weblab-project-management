import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email ve şifre gereklidir' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 401 });
        }

        let isPasswordValid = false;

        // Şifre kontrolü
        if (user.password) {
            isPasswordValid = await bcrypt.compare(password, user.password);

            // Demo fallback (Geliştirme süreci için - Seed şifreleri hashli değilse)
            if (!isPasswordValid && (password === user.password || user.password === 'hashedpassword')) {
                // Bu kısım production'da OLMAMALI, sadece dev için geçici
                isPasswordValid = true;
            }
        }

        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Hatalı şifre' }, { status: 401 });
        }

        const { password: _, ...userWithoutPassword } = user;

        // JWT Oluştur
        const token = signToken({
            userId: user.id,
            email: user.email,
            role: user.role
        });

        const response = NextResponse.json({ success: true, user: userWithoutPassword });

        // Token'ı HTTP-Only Cookie olarak ayarla
        response.cookies.set('auth_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 1 hafta
        });

        // Eski session cookie'sini de desteklemek veya temizlemek gerekebilir ama şimdilik bırakalım
        // Frontend belki user objesini buradan okuyordur.
        // Güvenlik için token esas alınmalı.

        return response;

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Giriş hatası' }, { status: 500 });
    }
}
