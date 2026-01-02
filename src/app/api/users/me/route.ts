
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// GET: Kullanıcı Bilgilerini Çek
export async function GET(request: Request) {
    try {
        const weblabSession = request.headers.get('cookie')?.split('; ').find(row => row.startsWith('weblab_session='))?.split('=')[1];

        let userId;

        if (weblabSession) {
            const userSession = JSON.parse(decodeURIComponent(weblabSession));
            userId = userSession.id;
        } else {
            // Fallback for demo if needed, but for settings act strict
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, title: true, avatarUrl: true }
        });

        return NextResponse.json(user);
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

// PATCH: Bilgileri Güncelle
export async function PATCH(request: Request) {
    try {
        const weblabSession = request.headers.get('cookie')?.split('; ').find(row => row.startsWith('weblab_session='))?.split('=')[1];
        if (!weblabSession) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const userSession = JSON.parse(decodeURIComponent(weblabSession));
        const userId = userSession.id;

        const body = await request.json();
        const { name, email, currentPassword, newPassword } = body;

        const updateData: any = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;

        // Şifre Değiştirme
        if (currentPassword && newPassword) {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user || !user.password) return NextResponse.json({ error: 'User not found' }, { status: 404 });

            const valid = await bcrypt.compare(currentPassword, user.password);
            if (!valid) {
                return NextResponse.json({ error: 'Mevcut şifre hatalı' }, { status: 400 });
            }

            updateData.password = await bcrypt.hash(newPassword, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData
        });

        // Update cookie if email/name changed? Ideally yes, but let's keep it simple for now.
        // Or re-issue cookie.

        const { password: _, ...userWithoutPassword } = updatedUser;
        const response = NextResponse.json({ success: true, user: userWithoutPassword });

        // Refresh cookie with new data (important if name change reflects in UI immediately)
        response.cookies.set('weblab_session', JSON.stringify(userWithoutPassword), {
            httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7
        });

        return response;

    } catch (error) {
        return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
    }
}
