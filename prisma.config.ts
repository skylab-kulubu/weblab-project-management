import { defineConfig } from '@prisma/config';

export default defineConfig({
    migrations: {
        seed: 'npx tsx prisma/seed.ts',
    },
    datasource: {
        provider: 'postgresql',
        url: process.env.DATABASE_URL || "postgresql://weblab:weblabpassword@localhost:5432/weblab_db?schema=public",
    },
});
