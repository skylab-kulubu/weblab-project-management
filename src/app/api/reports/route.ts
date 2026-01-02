
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: Fetch real reports data
export async function GET() {
    try {
        const totalProjects = await prisma.project.count();
        const totalTasks = await prisma.task.count();
        const completedTasks = await prisma.task.count({ where: { status: 'DONE' } });
        const criticalTasks = await prisma.task.count({ where: { priority: 'URGENT', status: { not: 'DONE' } } });

        // Calculate efficiency (Simple logic: completed / total)
        const teamEfficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return NextResponse.json({
            stats: {
                totalProjects,
                totalTasks,
                completedTasks,
                criticalTasks,
                teamEfficiency
            }
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
