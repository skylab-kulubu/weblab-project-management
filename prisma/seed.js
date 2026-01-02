
// Force set env var BEFORE require
process.env.DATABASE_URL = "postgresql://weblab:weblabpassword@127.0.0.1:5432/weblab_db";

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: ['info', 'warn', 'error'],
});

async function main() {
    try {
        console.log('Connecting via JS (Basic URL)...');
        await prisma.$connect();
        console.log('✅ Connected!');

        // Test query
        const count = await prisma.user.count();
        console.log('Users:', count);
    } catch (e) {
        console.error('❌ Error full object:', JSON.stringify(e, null, 2));
        console.error('❌ Error message:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
