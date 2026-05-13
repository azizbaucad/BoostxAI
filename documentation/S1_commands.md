S1 - Infrastructure: commandes utiles

Backend (local / prod tasks):

cd backend
npm install
npx prisma generate
npx prisma migrate deploy   # run migrations in production
npm run build
npm run start:prod

Frontend:

cd frontend
npm install
npm run build
# deploy with Vercel CLI or through Vercel GitHub integration
vercel --prod

Notes:
- Ajoute les variables d'environnement dans GitHub Secrets / Railway / Vercel avant d'exécuter les migrations.
- Pour Prisma/Neon: utiliser NEON_DATABASE_URL et NEON_DIRECT_DATABASE_URL (placeholders fournis dans backend/.env.example)
- Pour Redis/Upstash: renseigner REDIS_URL ou UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
