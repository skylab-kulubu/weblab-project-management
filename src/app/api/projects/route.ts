import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q');

        const projects = await prisma.project.findMany({
            where: query ? {
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { description: { contains: query, mode: 'insensitive' } }
                ]
            } : {},
            include: {
                _count: {
                    select: { tasks: true }
                },
                creator: true
            },
            orderBy: { updatedAt: 'desc' }
        });

        const sortedProjects = projects.sort((a, b) => {
            const priority: { [key: string]: number } = { 'ACTIVE': 1, 'PLANNING': 2, 'COMPLETED': 3 };
            const pA = priority[a.status] || 4;
            const pB = priority[b.status] || 4;
            return pA - pB;
        });

        return NextResponse.json(sortedProjects);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // RBAC: Rol Kontrolü
        let userId = body.userId;

        if (!userId) {
            // Fallback: Login sistemi tam oturana kadar ilk admini alalım (Demo amaçlı)
            const defaultUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
            if (defaultUser) userId = defaultUser.id;
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });

        if (!user) {
            return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 404 });
        }

        // Admin yetkisi kontrolü (User varsa)
        // if (user.role !== 'ADMIN') {
        //     return NextResponse.json({ error: 'Bu işlem için yetkiniz yok (Sadece Admin).' }, { status: 403 });
        // }

        const { name, description, key, tags } = body;
        const workspace = await prisma.workspace.findFirst();

        const project = await prisma.project.create({
            data: {
                name,
                description,
                key: key || name.substring(0, 3).toUpperCase(),
                tags: tags || [],
                workspaceId: workspace?.id!,
                creatorId: user.id
            }
        });

        return NextResponse.json(project);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
    }
}
