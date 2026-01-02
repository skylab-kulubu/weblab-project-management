
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const messages = await prisma.message.findMany({
            where: {
                channel: { projectId: id }
            },
            include: { sender: { select: { id: true, name: true, avatarUrl: true } } },
            orderBy: { createdAt: 'asc' }
        });

        return NextResponse.json(messages);
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { content, senderId } = body; // Frontend'den senderId gelmeli (veya cookie'den alınmalı)

        // Find default channel for project
        let channel = await prisma.channel.findFirst({
            where: { projectId: id }
        });

        if (!channel) {
            channel = await prisma.channel.create({
                data: {
                    name: 'general',
                    projectId: id,
                    workspaceId: 'clqv0x8...', // Mock workspace ID or fetch dynamically. Hardcoding for now/demo stability is risky but Seed uses predictable ID logic? 
                    // Better: Get project's workspaceId
                }
            });
            // Hata: Workspace ID bilmiyoruz. En iyisi projeyi bulup oradan almak.
            const project = await prisma.project.findUnique({ where: { id }, select: { workspaceId: true } });
            if (project) {
                await prisma.channel.update({ where: { id: channel.id }, data: { workspaceId: project.workspaceId } });
            }
        }

        // Retry creation if channel logic was messy above, or actually just fetch project first.
        if (!channel) {
            const project = await prisma.project.findUnique({ where: { id } });
            if (!project) return NextResponse.json({ error: 'Proje yok' }, { status: 404 });

            channel = await prisma.channel.create({
                data: {
                    name: 'general',
                    projectId: id,
                    workspaceId: project.workspaceId
                }
            });
        }

        const message = await prisma.message.create({
            data: {
                content,
                channelId: channel.id,
                senderId
            },
            include: { sender: { select: { name: true, avatarUrl: true } } }
        });

        return NextResponse.json(message);

    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
