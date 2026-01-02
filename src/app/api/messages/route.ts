
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: Fetch Channels (with last message) OR Messages for a Channel
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const channelId = searchParams.get('channelId');

        if (channelId) {
            // Fetch messages for a specific channel
            const messages = await prisma.message.findMany({
                where: { channelId },
                include: { sender: { select: { name: true, avatarUrl: true, id: true } } },
                orderBy: { createdAt: 'asc' }
            });
            return NextResponse.json(messages);
        } else {
            // Fetch all channels for the user (Demo: fetch all public + dms)
            // In a real app, filtering by user membership is needed.
            const channels = await prisma.channel.findMany({
                include: {
                    messages: {
                        take: 1,
                        orderBy: { createdAt: 'desc' }
                    }
                }
            });
            return NextResponse.json(channels);
        }
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

// POST: Send a message
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { content, channelId, senderId } = body;

        // Demo fallback for senderId if not provided
        let effectiveSenderId = senderId;
        if (!effectiveSenderId) {
            const user = await prisma.user.findFirst();
            effectiveSenderId = user?.id;
        }

        const message = await prisma.message.create({
            data: {
                content,
                channelId,
                senderId: effectiveSenderId
            },
            include: { sender: { select: { name: true, avatarUrl: true } } }
        });

        return NextResponse.json(message);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
