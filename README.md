# Alamein Hospital — Patient-Centered Care Quality Improvement Platform

CSE251 Software Engineering · Project Bonus · Fox Team · Alamein International University

A working web application built from the team's own diagrams: DFD Level 0/1/2, the Level 1 architecture
and the five sequence diagrams. Five user types, a real PostgreSQL database, and every action writes to
that database.

- **Frontend** — Next.js 14 (App Router), server-rendered pages, hand-written CSS
- **Backend** — Next.js route handlers (one per DFD process step)
- **Database** — PostgreSQL through Prisma (19 tables)
- **Hosting** — Vercel + a free Postgres (Neon or Supabase)

---

## Demo accounts

All accounts use the password **`Passw0rd!`**

| Role | Email | Lands on |
| --- | --- | --- |
| Patient | `sara.patient@clinic.test` | `/patient` |
| Receptionist | `reception@clinic.test` | `/reception` |
| Doctor | `doctor.card@clinic.test` | `/doctor` |
| Nurse | `nurse.card@clinic.test` | `/doctor` |
| Department Manager | `manager.card@clinic.test` | `/manager` |
| System Administrator | `admin@clinic.test` | `/admin` |

---

## Run it locally

You need Node.js 18+ and a PostgreSQL database.

```bash
# 1. install
npm install

# 2. point it at a database (any Postgres will do)
cp .env.example .env
#    edit DATABASE_URL if your database is not localhost

# 3. create the tables and load the demo data
npm run db:push
npm run db:seed

# 4. start
npm run dev
#    open http://localhost:3000
```

`npm run db:reset` wipes everything and reloads the seed in one step.

### The database is real

There is no SQLite fallback and no in-memory store. `prisma/schema.prisma` holds 19 models:
`User`, `Session`, `PasswordReset`, `Document`, `Notification`, `Clinic`, `Terminal`, `TerminalTransfer`,
`QueueTicket`, `TicketChange`, `Payment`, `Feedback`, `Complaint`, `QualityAction`, `Consultation`,
`RosterShift`, `Competency`, `SafetyAudit`. Each one maps to a data store or a process in the DFD
(see `docs/DFD-MAPPING.md`).

To show a change happening live in the database during the demo video:

```bash
psql "$DATABASE_URL" -c 'select "ticketNo", status, "queueDate" from "QueueTicket" order by "createdAt" desc limit 5;'
```

Run that before and after booking a ticket on the website, and the new row appears.

---

## Deploy it (about 5 minutes)

1. **Create the database.** At [neon.tech](https://neon.tech) (or Supabase) create a free project and
   copy the connection string. It looks like
   `postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`.
2. **Push this folder to GitHub** (see the next section), then at [vercel.com](https://vercel.com)
   choose *Add New → Project* and import the repository.
3. **Add the environment variable** in Vercel: `DATABASE_URL` = the string from step 1. Nothing else is
   needed. Vercel builds with `prisma generate && next build` automatically (`postinstall`).
4. **Create the tables and demo data once**, from your own machine, pointing at the same database:

   ```bash
   DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npx prisma db push
   DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npm run db:seed
   ```

5. Open the Vercel URL. Done. `prisma db push` is only needed when the schema changes.

> If you deploy to a serverless host, the Neon connection string must include `?sslmode=require`.
> Supabase users should use the **connection pooling** string (port 6543) as `DATABASE_URL`.

---

## GitHub repository

The bonus asks for a public repository with one branch per team member and commits on each.

```bash
git init
git add .
git commit -m "Alamein Hospital platform: full implementation"
git branch -M main
git remote add origin https://github.com/<your-account>/<your-repo>.git
git push -u origin main

# one branch per member (the branch is created and pushed empty, then each member commits)
for m in anan mariam mohamed noor youssef menna; do
  git branch "member/$m"
  git push origin "member/$m"
done
```

`scripts/push-to-github.sh` does the whole thing for you once you are logged in with `gh auth login`.

Commit messages matter for the marks, so let each member make at least two real commits on their own
branch (`git checkout member/anan`, edit something small, commit, push).

---

## What is real and what is simulated

| Area | Status |
| --- | --- |
| Authentication, sessions, bcrypt password hashes | Real. 10 failed attempts suspend an account (FR5.3) |
| OTP verification on registration | Real code, real expiry, stored in the database. The SMS is **simulated**: the code is shown on the verify screen |
| Queue booking, ticket numbers, chronological position | Real |
| Online card payment | **Simulated gateway.** No money moves. `4242 4242 4242 4242` approves, `4000 0000 0000 0002` declines. The `Payment` row is written for real |
| Cash collection at reception | Real |
| Feedback, complaints, 48-hour escalation | Real. Escalation runs whenever a manager screen loads |
| Quality improvement actions and implementation rate | Real |
| Consultation summaries | Real |
| Email or SMS delivery | Not implemented. Both are simulated on screen |
| Identity document upload | Real upload, real pre-validation, stored in Postgres |
| Excel and PDF export | Real .xlsx (exceljs) and CSV; the PDF is a print-laid-out page you save from the browser |
| Password recovery | Real single-use token with a 30-minute expiry; the email is simulated |
| Multi-clinic terminals, rosters, competency, safety audits | Real, seeded with demo records |

---

## Project layout

```
app/
  page.tsx                  sign in (process 1.0)
  register/ verify/         registration and OTP (process 11.0)
  patient/                  patient portal: dashboard, booking, ticket, checkout, feedback, complaints
  reception/                front desk: overview, walk-in, queue board, cash desk, terminals, shift report
  doctor/                   clinic queue and consultation summaries
  manager/                  analytics dashboard, feedback report, complaints, improvement actions,
                            rosters, competency, safety audits, printable report
  admin/                    platform overview, users, all tickets, all complaints
  api/                      every mutation, one route per DFD process step
components/                 Shell (navigation) and small UI pieces
lib/                        database client, auth, formatting, escalation rule
prisma/                     schema.prisma (10 models) and seed.js (demo data)
prototype/                  30 linked HTML screens, hostable as a static site
docs/                       DFD mapping
EXPLAINER.md                what to say about each page in the demo video
TRACEABILITY.md             every use case and FR id mapped to a page
```

---

## Notes for the marker

- Every page is server-rendered and reads from Postgres on each request, so the numbers on screen are
  always the current database state.
- Authorisation is enforced on the server: a patient who types `/admin` is redirected to their own
  portal, and every API route checks the role before it writes.
- Passwords are bcrypt hashes, sessions are random 256-bit tokens stored in the `Session` table.


## Deploying

The five-minute version is in [DEPLOY.md](DEPLOY.md): create a free Postgres, set `DATABASE_URL`, `AUTH_SECRET` and `SEED_SECRET` on Vercel, deploy, then open `/api/seed?secret=YOUR_SEED_SECRET` once to load the demo data.

The seed route is guarded: it answers 401 when the secret is wrong or missing, 503 when `SEED_SECRET` is not set on the server, and 409 when the database already holds data, so it can never wipe a live deployment.
