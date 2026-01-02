
const { Client } = require('pg');

const client = new Client({
    connectionString: process.env.DATABASE_URL || "postgresql://weblab:weblabpassword@127.0.0.1:5432/weblab_db?schema=public"
});

// Simple UUID/CUID simulation
function genId() {
    return 'cm' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Fixed hash for '123456' using bcryptjs (if available) or a placeholder that works if the app accepts it.
// Ideally usage of bcryptjs is preferred.
let hashFn = (pass) => Promise.resolve('$2a$12$CQ.7/7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7.7'); // Fallback
try {
    const bcrypt = require('bcryptjs');
    hashFn = (pass) => bcrypt.hash(pass, 10);
} catch (e) {
    console.log('bcryptjs not found, using placeholder hash');
}


async function main() {
    await client.connect();
    console.log('✅ Connected to DB');

    try {
        // 1. Cleanup
        console.log('🗑️  Cleaning up...');
        const tables = [
            'ActivityLog', 'Comment', 'Attachment', 'ChecklistItem', 'MessageRead', 'Message',
            'SocialPost', 'Task', 'Channel', 'ProjectProposal', 'Project', 'Email',
            'Notification', 'WorkspaceMember', 'Workspace', 'User'
        ];

        for (const table of tables) {
            try {
                await client.query(`TRUNCATE TABLE "${table}" CASCADE;`);
            } catch (e) {
                try { await client.query(`TRUNCATE TABLE "${table.toLowerCase()}" CASCADE;`); } catch (ex) { }
            }
        }
        console.log('✅ Cleaned.');

        // 2. Data Generation
        const passHash = await hashFn('123456');

        // Workspace
        const wsId = genId();
        await client.query(
            `INSERT INTO "Workspace" (id, name, slug, "createdAt", "updatedAt") VALUES ($1, $2, $3, NOW(), NOW())`,
            [wsId, 'Skylab Teknoloji', 'skylab-tech']
        );

        // Admin User (Generic)
        const adminId = genId();
        await client.query(
            `INSERT INTO "User" (id, email, name, password, role, title, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
            [adminId, 'admin@skylab.com', 'Admin', passHash, 'ADMIN', 'System Administrator']
        );

        // Workspace Member (Admin)
        await client.query(
            `INSERT INTO "WorkspaceMember" (id, role, "userId", "workspaceId", "joinedAt") VALUES ($1, $2, $3, $4, NOW())`,
            [genId(), 'OWNER', adminId, wsId]
        );

        // Users (20)
        const users = [adminId];
        const roles = ['Frontend Dev', 'Backend Dev', 'UI/UX', 'PM', 'QA'];
        for (let i = 1; i <= 20; i++) {
            const uid = genId();
            await client.query(
                `INSERT INTO "User" (id, email, name, password, role, title, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
                [uid, `user${i}@skylab.com`, `User ${i}`, passHash, 'MEMBER', roles[i % roles.length]]
            );
            users.push(uid);

            await client.query(
                `INSERT INTO "WorkspaceMember" (id, role, "userId", "workspaceId", "joinedAt") VALUES ($1, $2, $3, $4, NOW())`,
                [genId(), 'MEMBER', uid, wsId]
            );
        }
        console.log('✅ Users created.');

        // Projects (10)
        const projects = [];
        const pNames = ['Mobile App', 'Web Portal', 'CRM', 'E-Commerce', 'AI Tool', 'Analytics Dash', 'HR System', 'Finance App', 'Game', 'Blog'];
        for (let i = 0; i < 10; i++) {
            const pid = genId();
            const creator = users[Math.floor(Math.random() * users.length)];

            await client.query(
                `INSERT INTO "Project" (id, name, description, key, status, "workspaceId", "creatorId", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
                [pid, pNames[i], `Description for ${pNames[i]}`, `PRJ-${i + 1}`, 'ACTIVE', wsId, creator]
            );
            projects.push(pid);
        }
        console.log('✅ Projects created.');

        // Tasks (10 per project) & Comments & Attachments
        const priorities = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];
        const statuses = ['TODO', 'IN_PROGRESS', 'DONE'];

        for (const pid of projects) {
            for (let j = 0; j < 10; j++) {
                const assignee = users[Math.floor(Math.random() * users.length)];
                const taskId = genId();
                await client.query(
                    `INSERT INTO "Task" (id, title, description, priority, status, points, "projectId", "assigneeId", "dueDate", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() + interval '${Math.floor(Math.random() * 20)} days', NOW(), NOW())`,
                    [taskId, `Task ${j + 1}`, 'Auto generated task', priorities[j % 4], statuses[j % 3], Math.floor(Math.random() * 5) + 1, pid, assignee]
                );

                // Comments
                if (Math.random() > 0.5) {
                    await client.query(
                        `INSERT INTO "Comment" (id, content, "taskId", "authorId", "createdAt") VALUES ($1, $2, $3, $4, NOW())`,
                        [genId(), 'Looks good!', taskId, users[Math.floor(Math.random() * users.length)]]
                    );
                }
            }

            // Attachments (3 files per project)
            const files = [
                { n: 'Spec.pdf', t: 'PDF', s: 2048 }, { n: 'Design.fig', t: 'Figma', s: 12000 }, { n: 'Logo.png', t: 'Image', s: 500 }
            ];
            for (const f of files) {
                await client.query(
                    `INSERT INTO "Attachment" (id, name, type, size, url, "projectId", "uploadedById", "createdAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
                    [genId(), f.n, f.t, f.s, '#', pid, users[0]]
                );
            }
        }
        console.log('✅ Tasks & Files created.');

        // Channels (General, Random, + 1 per project)
        const channels = [];
        const publicChannels = ['General', 'Random', 'Announcements'];
        for (const pname of publicChannels) {
            const cid = genId();
            await client.query(
                `INSERT INTO "Channel" (id, name, type, "workspaceId", "createdAt") VALUES ($1, $2, $3, $4, NOW())`,
                [cid, pname, 'PUBLIC', wsId]
            );
            channels.push(cid);
        }

        // Messages in Channels
        const msgs = ['Hello everyone!', 'Any updates?', 'Good morning', 'Please check the latest PR', 'Meeting at 10am', 'Where is the coffee?', ' deployed to prod'];
        for (const cid of channels) {
            for (let k = 0; k < 5; k++) {
                const sender = users[Math.floor(Math.random() * users.length)];
                const mid = genId();
                await client.query(
                    `INSERT INTO "Message" (id, content, "channelId", "senderId", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, NOW() - interval '${k} hours', NOW())`,
                    [mid, msgs[Math.floor(Math.random() * msgs.length)], cid, sender]
                );
            }
        }
        console.log('✅ Channels & Messages created.');

        // Social Posts
        const platforms = ['TWITTER', 'LINKEDIN', 'INSTAGRAM'];
        const postStatuses = ['DRAFT', 'SCHEDULED', 'PUBLISHED'];
        for (let i = 0; i < 15; i++) {
            const creator = users[Math.floor(Math.random() * users.length)];
            await client.query(
                `INSERT INTO "SocialPost" (id, platform, content, status, "creatorId", "createdAt", "scheduledFor") VALUES ($1, $2, $3, $4, $5, NOW(), NOW() + interval '${i} days')`,
                [genId(), platforms[i % 3], `Social media content update #${i + 1}`, postStatuses[i % 3], creator]
            );
        }
        console.log('✅ Social Posts created.');

        // Project Proposals
        const proposalStatuses = ['PENDING', 'APPROVED', 'REJECTED'];
        for (let i = 0; i < 5; i++) {
            const proposer = users[Math.floor(Math.random() * users.length)];
            await client.query(
                `INSERT INTO "ProjectProposal" (id, title, description, status, votes, "proposerId", "createdAt") VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
                [genId(), `Proposal ${i + 1}`, `This is a proposal for a new interesting project ${i + 1}`, proposalStatuses[i % 3], Math.floor(Math.random() * 10), proposer]
            );
        }
        console.log('✅ Project Proposals created.');

        // Emails (Inbox for Admin)
        for (let i = 0; i < 10; i++) {
            const fromUser = users[Math.floor(Math.random() * users.length)];
            await client.query(
                `INSERT INTO "Email" (id, subject, body, "from", "to", "isRead", "folder", "userId", "createdAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() - interval '${i} hours')`,
                [genId(), `Project Update ${i}`, `Here is the update regarding project...`, `user${i}@skylab.com`, 'admin@skylab.com', i % 2 === 0, 'INBOX', adminId]
            );
        }
        console.log('✅ Emails created.');


    } catch (e) {
        console.error('❌ Error:', e);
    } finally {
        await client.end();
    }
}

main();
