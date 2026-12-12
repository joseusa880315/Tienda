# Tienda Online

Tienda online con Next.js + Prisma + PostgreSQL.

## Variables de entorno

Crea estas variables en Vercel (o en `.env` local):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"
AUTH_SECRET="un-secreto-largo-y-seguro"
ADMIN_EMAIL="joseusa880315@gmail.com"
```

## Desarrollo local

```bash
npm install
npx prisma migrate dev
npm run dev
```

## Publicar en Vercel

1. Sube este repo a GitHub.
2. Entra a https://vercel.com/new e importa el repo.
3. Crea una base de datos PostgreSQL (recomendado: Neon) y copia la `DATABASE_URL`.
4. En Vercel > Project Settings > Environment Variables agrega:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `ADMIN_EMAIL`
5. Deploy.

El build ejecuta `prisma generate` y `prisma migrate deploy` automáticamente.

## Admin

- Login admin: `/admin/login`
- Panel: `/admin`
