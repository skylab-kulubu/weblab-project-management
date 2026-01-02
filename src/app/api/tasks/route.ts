import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const tasks = await prisma.task.findMany({
            include: {
                assignee: { select: { id: true, name: true, avatarUrl: true } },
                project: { select: { key: true, tags: true } },
                _count: { select: { comments: true } }
            },
            orderBy: { updatedAt: 'desc' }
        });

        // Frontend formatına dönüştür
        const formattedTasks = tasks.map(t => ({
            id: t.id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            tags: t.tags.length > 0 ? t.tags : t.project.tags, // Proje etiketlerini fallback olarak kullanalım
            comments: t._count.comments,
            due: t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'No Date',
            assignee: t.assignee?.name ? t.assignee.name.split(' ').map((n: string) => n[0]).join('') : '?'
        }));

        return NextResponse.json(formattedTasks);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
    }
}
