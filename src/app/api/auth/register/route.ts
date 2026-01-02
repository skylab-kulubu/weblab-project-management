
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, password } = body;

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Tüm alanlar gereklidir.' }, { status: 400 });
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return NextResponse.json({ error: 'Bu email adresi zaten kullanımda.' }, { status: 409 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                avatarUrl: `https://ui-avatars.com/api/?name=${name}&background=random`
            }
        });

        const { password: _, ...userWithoutPassword } = newUser;

        // Auto-login after register
        const response = NextResponse.json({ success: true, user: userWithoutPassword });
        response.cookies.set('weblab_session', JSON.stringify(userWithoutPassword), {
            httpOnly: true,
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 1 week
        });

        return response;

    } catch (error) {
        return NextResponse.json({ error: 'Kayıt başarısız.' }, { status: 500 });
    }
}
