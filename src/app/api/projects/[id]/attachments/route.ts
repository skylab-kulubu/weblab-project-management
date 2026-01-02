
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        console.log(`[API] Upload request for project: ${id}`);

        let formData;
        try {
            formData = await request.formData();
        } catch (e) {
            console.error('[API] Failed to parse FormData:', e);
            return NextResponse.json({ error: 'Invalid Format', details: 'Could not parse form data' }, { status: 400 });
        }

        const file = formData.get('file') as File;

        if (!file) {
            console.error('[API] No file found in FormData');
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Determine uploadedBy
        let userId: string | null = formData.get('userId') as string;

        // Try to resolve user ID safely
        if (!userId || userId === 'undefined' || userId === 'null') {
            try {
                const project = await prisma.project.findUnique({ where: { id }, select: { creatorId: true } });
                userId = project?.creatorId || null;
            } catch (dbError) {
                console.error('[API] DB Error fetching project:', dbError);
            }
        }

        if (!userId) {
            try {
                const firstUser = await prisma.user.findFirst();
                userId = firstUser?.id || null;
            } catch (dbError) {
                console.error('[API] DB Error fetching first user:', dbError);
            }
        }

        if (userId === '') userId = null;

        console.log(`[Upload] Project: ${id}, User: ${userId}, File: ${file.name}, Size: ${file.size}`);

        // Create Attachment Record with Content (BLOB)
        const attachment = await prisma.attachment.create({
            data: {
                name: file.name,
                type: file.type || 'unknown',
                size: file.size,
                content: buffer,
                url: '#',
                projectId: id,
                uploadedById: userId
            },
            include: {
                uploadedBy: true
            }
        });

        // Update URL to point to file API with ID
        const finalAttachment = await prisma.attachment.update({
            where: { id: attachment.id },
            data: { url: `/api/files/${attachment.id}` },
            include: { uploadedBy: true }
        });

        // Don't send 'content' back in JSON to keep response light
        const { content, ...responseAttachment } = finalAttachment;

        return NextResponse.json(responseAttachment);

    } catch (error) {
        console.error('[API] Critical Upload Error:', error);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}
