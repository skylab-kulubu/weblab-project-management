FROM node:20-alpine

# Gerekli sistem kütüphaneleri
RUN apk add --no-cache libc6-compat openssl

WORKDIR /app

# Paketleri yükle
COPY package.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN rm -f package-lock.json pnpm-lock.yaml && \
    npm install

# Kaynak kodları kopyala
COPY . .

# Prisma Generate (Schema yolunu explicit belirterek)
ENV PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=1
RUN npx prisma generate --schema=./prisma/schema.prisma

# Portu aç
EXPOSE 3000

# Başlatma Komutu: Push -> Seed -> Dev
CMD sh -c "npx prisma db push && npx prisma db seed && npm run dev"
