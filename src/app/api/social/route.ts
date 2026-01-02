import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const posts = await prisma.socialPost.findMany({
            orderBy: { scheduledFor: 'asc' },
            include: { creator: { select: { name: true, avatarUrl: true } } }
        });
        return NextResponse.json(posts);
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        // DEMO: Creator ID'yi şimdilik hardcoded alıyoruz (Login sistemi tam oturana kadar)
        // Gerçekte session.user.id olmalı.
        const user = await prisma.user.findFirst();

        const post = await prisma.socialPost.create({
            data: {
                platform: body.platform, // Twitter, LinkedIn
                content: body.content,
                scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : null,
                status: 'SCHEDULED',
                creatorId: user?.id!
            }
        });

        return NextResponse.json(post);
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
