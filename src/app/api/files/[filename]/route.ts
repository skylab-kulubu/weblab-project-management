
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ filename: string }> } // Actually ID string in this context
) {
    try {
        const { filename } = await params;
        const attachmentId = filename; // We use filename slot for ID match in nextjs routing

        // Fetch valid Attachment with Content
        const attachment = await prisma.attachment.findUnique({
            where: { id: attachmentId as string },
            select: { content: true, type: true, name: true }
        });

        if (!attachment || !attachment.content) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        // Return Buffer
        return new NextResponse(attachment.content, {
            headers: {
                'Content-Type': attachment.type || 'application/octet-stream',
            }
        });

    } catch (error) {
        console.error('File DB Read Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
