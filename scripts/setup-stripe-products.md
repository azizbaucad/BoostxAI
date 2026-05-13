# Setup Stripe — Créer les 3 produits BoostxAI

## 1. Ouvrir le Dashboard Stripe
https://dashboard.stripe.com/test/products

## 2. Créer les 3 produits (mode TEST)

### Produit 1 : BoostxAI Starter
- **Nom** : BoostxAI Starter
- **Prix** : 29,00 EUR — Récurrent — Mensuel
- **Copier** l'ID du prix → `price_xxxx` → coller dans `backend/.env` :
  ```
  STRIPE_PRICE_STARTER_MONTHLY=price_xxxx
  ```

### Produit 2 : BoostxAI Pro
- **Nom** : BoostxAI Pro
- **Prix** : 89,00 EUR — Récurrent — Mensuel
- **Copier** l'ID du prix → `price_xxxx` → coller dans `backend/.env` :
  ```
  STRIPE_PRICE_PRO_MONTHLY=price_xxxx
  ```

### Produit 3 : BoostxAI Enterprise
- **Nom** : BoostxAI Enterprise
- **Prix** : 299,00 EUR — Récurrent — Mensuel
- **Copier** l'ID du prix → `price_xxxx` → coller dans `backend/.env` :
  ```
  STRIPE_PRICE_ENTERPRISE_MONTHLY=price_xxxx
  ```

## 3. Récupérer le Webhook Secret (dev local)

Dans un terminal, lancer :
```bash
stripe login
stripe listen --forward-to localhost:3001/v1/webhooks/stripe
```

Stripe affiche : `Ready! Your webhook signing secret is whsec_xxxx`  
→ Copier dans `backend/.env` :
```
STRIPE_WEBHOOK_SECRET=whsec_xxxx
```

## 4. Vérifier le Customer Portal

https://dashboard.stripe.com/test/settings/billing/portal  
→ Activer "Allow customers to cancel subscriptions"  
→ Activer "Allow customers to switch plans"

## 5. Checklist finale Stripe

- [ ] Produit Starter créé + price_xxx dans .env
- [ ] Produit Pro créé + price_xxx dans .env
- [ ] Produit Enterprise créé + price_xxx dans .env
- [ ] `stripe listen` lancé + whsec_xxx dans .env
- [ ] Customer Portal configuré
