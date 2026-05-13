S2 - Stripe: commandes utiles

cd C:\Users\Precision\Desktop\BoostxAI\backend
npm install
# install stripe client
npm i stripe
npx prisma generate
npx prisma migrate dev --name add-stripe-models
# or in production
npx prisma migrate deploy

# Run backend locally (ensure STRIPE keys set in env)
npm run start:dev

# Test webhook locally with stripe CLI
stripe listen --forward-to localhost:3000/payments/webhook
