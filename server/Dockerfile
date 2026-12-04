FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Prisma 7 requires DATABASE_URL while loading its config
ENV DATABASE_URL="postgresql://postgres:password@localhost:5432/driveflow?schema=public"

RUN npx prisma generate

RUN npm run build

EXPOSE 5000

CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]