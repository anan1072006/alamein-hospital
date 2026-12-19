# Deploying Alamein Hospital

Five steps, about five minutes. You need a GitHub account, a Vercel account and a free Postgres database.

## 1. Put the code on GitHub

The repository is already there: `github.com/anan1072006/alamein-hospital`. If you fork or copy it, push the copy to your own repository.

## 2. Create a free Postgres database

Use any of these, all free and no card needed:

- **Neon** (neon.tech) - create a project, copy the connection string. It looks like `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`
- **Supabase** (supabase.com) - Project settings -> Database -> Connection string -> URI
- **Vercel Postgres** - in your Vercel project, Storage -> Create -> Postgres

Keep the connection string: that is your `DATABASE_URL`.

## 3. Set the variables on Vercel

In the Vercel project: **Settings -> Environment Variables**, add these for Production (and Preview if you want):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | the connection string from step 2 |
| `AUTH_SECRET` | any long random string, for example from `openssl rand -hex 32` |
| `SEED_SECRET` | a word you choose, needed only to seed the demo data |

## 4. Deploy

Push to the repository (Vercel deploys automatically), or press **Deploy** in Vercel.

The build runs `prisma generate` and `next build` for you. If the build complains that the tables do not exist, run the migration once from your machine with the production `DATABASE_URL` in your shell:

```bash
npx prisma db push
```

## 5. Seed the demo data once

Open this URL in a browser, with your own secret:

```
https://your-app.vercel.app/api/seed?secret=YOUR_SEED_SECRET
```

You should get back `{"ok":true,"users":...}`. Then open the site and sign in with `sara.patient@clinic.test` / `Passw0rd!`.

The route refuses to run twice: if the database already has data it answers 409 instead of wiping it. To start over, empty the database (`npx prisma db push --force-reset`) and call the route again.

## Running it locally instead

```bash
npm install
echo 'DATABASE_URL="postgresql://..."' > .env
npx prisma db push
npm run db:seed
npm run dev
```
