import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                title: true,
                // role: true, // İstersek ekleriz
                avatarUrl: true
                // Online durumu için activity log veya son görülme eklenebilir ama şimdilik mock status.
            },
            take: 100 // Güvenlik için limit
        });

        // Mock status ekleyelim (Gerçek zamanlı sistem olmadan status'u bilemeyiz)
        const usersWithStatus = users.map(u => ({
            ...u,
            status: Math.random() > 0.3 ? 'Online' : 'Offline'
        }));

        return NextResponse.json(usersWithStatus);
    } catch (error) {
        console.error('Users API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}
