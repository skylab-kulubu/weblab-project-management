
import { PrismaClient, Role, ProjectStatus, TaskStatus, Priority } from '@prisma/client';
import { hash } from 'bcryptjs';

// Veritabanı URL'sini doğrudan veriyoruz (Env okuma sorununa karşı)
const prisma = new PrismaClient({
    datasources: {
        db: {
            url: "postgresql://weblab:weblabpassword@localhost:5432/weblab_db?schema=public"
        },
    },
});

async function main() {
    console.log('🚀 Seed işlemi başlatılıyor...');

    try {
        console.log('🗑️  Eski veriler temizleniyor...');

        // Temizlik
        await prisma.activityLog.deleteMany();
        await prisma.comment.deleteMany();
        await prisma.attachment.deleteMany();
        await prisma.checklistItem.deleteMany();
        await prisma.messageRead.deleteMany();
        await prisma.message.deleteMany();
        await prisma.socialPost.deleteMany();
        await prisma.task.deleteMany();
        await prisma.channel.deleteMany();
        await prisma.projectProposal.deleteMany();
        await prisma.project.deleteMany();
        await prisma.email.deleteMany();
        await prisma.notification.deleteMany();
        await prisma.workspaceMember.deleteMany();
        await prisma.workspace.deleteMany();
        await prisma.user.deleteMany();

        console.log('✅ Temizlik tamamlandı.');

        // Workspace
        console.log('🏢 Workspace oluşturuluyor...');
        const workspace = await prisma.workspace.create({
            data: {
                name: 'Skylab Teknoloji',
                slug: 'skylab-tech',
            }
        });

        // Kullanıcılar
        console.log('👥 50 Kullanıcı oluşturuluyor...');
        const passwordHash = await hash('123456', 10);
        const rolesList = ['Frontend Developer', 'Backend Developer', 'UI/UX Designer', 'Project Manager', 'QA Specialist', 'DevOps Engineer', 'CTO', 'Product Owner'];
        const firstNames = ['Ali', 'Ayşe', 'Mehmet', 'Fatma', 'Can', 'Zeynep', 'Emre', 'Elif', 'Burak', 'Selin', 'Murat', 'Gamze', 'Ozan', 'Ece', 'Kaan', 'Deniz', 'Cem', 'Buse', 'Arda', 'İrem'];
        const lastNames = ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Öztürk', 'Arslan', 'Doğan'];

        const createdUsers = [];

        for (let i = 0; i < 50; i++) {
            const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
            const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
            const email = `user${i + 1}.${Math.random().toString(36).substring(7)}@skylab.com`; // Unique email garantisi
            const role = i === 0 ? Role.ADMIN : Role.MEMBER;

            const user = await prisma.user.create({
                data: {
                    email,
                    name: `${fn} ${ln}`,
                    password: passwordHash,
                    title: rolesList[Math.floor(Math.random() * rolesList.length)],
                    role: role,
                    workspaces: {
                        create: {
                            workspaceId: workspace.id,
                            role: role
                        }
                    },
                    avatarUrl: undefined // Avatar şimdilik boş kalsın veya random bir string
                }
            });
            createdUsers.push(user);
            // Aşırı log basmamak için her 10 kullanıcıda bir info
            if ((i + 1) % 10 === 0) console.log(`   -> ${i + 1} kullanıcı eklendi.`);
        }

        // Projeler
        console.log('📂 20 Proje oluşturuluyor...');
        const createdProjects = [];
        const projectStatuses = [ProjectStatus.ACTIVE, ProjectStatus.ON_HOLD, ProjectStatus.PLANNING, ProjectStatus.COMPLETED];

        for (let i = 0; i < 20; i++) {
            const creator = createdUsers[Math.floor(Math.random() * createdUsers.length)];
            const project = await prisma.project.create({
                data: {
                    name: `Proje ${i + 1} - ${['Web', 'Mobil', 'AI', 'Finans', 'E-ticaret'][i % 5]}`,
                    description: 'Bu proje Skylab yönetim sistemi tarafından otomatik oluşturulmuştur.',
                    key: `PRJ-${i + 1}`,
                    status: projectStatuses[Math.floor(Math.random() * projectStatuses.length)],
                    workspaceId: workspace.id,
                    creatorId: creator.id,
                }
            });
            createdProjects.push(project);
        }

        // Görevler
        console.log('📝 Görevler oluşturuluyor (Her projeye ~10)...');
        let taskCount = 0;
        for (const project of createdProjects) {
            for (let j = 0; j < 10; j++) {
                const assignee = createdUsers[Math.floor(Math.random() * createdUsers.length)];
                const status = Object.values(TaskStatus)[Math.floor(Math.random() * Object.values(TaskStatus).length)];

                await prisma.task.create({
                    data: {
                        title: `Görev ${j + 1}: ${project.name} Geliştirmesi`,
                        description: 'Otomatik oluşturulan görev açıklaması.',
                        status: status,
                        priority: Priority.NORMAL,
                        projectId: project.id,
                        assigneeId: assignee.id,
                        points: Math.floor(Math.random() * 5) + 1,
                        dueDate: new Date()
                    }
                });
                taskCount++;
            }
        }
        console.log(`✅ Toplam ${taskCount} görev oluşturuldu.`);

        console.log('🎉 TÜM İŞLEMLER BAŞARIYLA TAMAMLANDI!');

    } catch (error) {
        console.error('❌ SEED HATASI:', error);
        throw error;
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
