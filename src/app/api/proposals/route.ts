import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';


export async function GET() {
    const proposals = await prisma.projectProposal.findMany({
        include: { proposer: true },
        orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(proposals);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, description, userId } = body;

        // AI Analizi: Kategoriyi otomatik belirle
        // Backend tarafında basit bir keyword analizi veya servisi kullanabiliriz.
        let category = "Genel";
        if (description.toLowerCase().includes('mobile') || description.toLowerCase().includes('app')) category = "Mobile App";
        if (description.toLowerCase().includes('web') || description.toLowerCase().includes('site')) category = "Web Platform";
        if (description.toLowerCase().includes('data') || description.toLowerCase().includes('ai')) category = "Data & AI";

        const proposal = await prisma.projectProposal.create({
            data: {
                title,
                description,
                category,
                proposerId: userId // Frontend'den aktif kullanıcı ID'si gelmeli
            }
        });

        return NextResponse.json(proposal);
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
