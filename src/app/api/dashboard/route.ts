import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const activeProjects = await prisma.project.count({ where: { status: 'ACTIVE' } });
        const completedProjects = await prisma.project.count({ where: { status: 'COMPLETED' } });
        const totalUsers = await prisma.user.count();

        // Görevi olan unique kullanıcıları bul (Verimlilik hesabı için)
        const usersWithTasks = await prisma.task.groupBy({
            by: ['assigneeId'],
            where: {
                assigneeId: { not: null }
            }
        });
        const activeUserCount = usersWithTasks.length;

        // Son 4 proje (Tek satır için)
        const recentProjects = await prisma.project.findMany({
            take: 4,
            orderBy: { updatedAt: 'desc' },
            include: { creator: { select: { name: true } } }
        });

        // Verimlilik: Görevli Personel / Toplam Personel
        const efficiency = totalUsers === 0 ? 0 : Math.round((activeUserCount / totalUsers) * 100);

        return NextResponse.json({
            stats: {
                activeProjects,
                completedProjects,
                teamEfficiency: efficiency,
                totalUsers
            },
            recentProjects
        });
    } catch (error) {
        console.error('Dashboard API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
    }
}
