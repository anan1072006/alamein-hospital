# Alamein Hospital — Patient-Centered Care Quality Improvement Platform

CSE251 Software Engineering · Project Bonus · Fox Team · Alamein International University

A working web application built from the team's own diagrams: DFD Level 0/1/2, the Level 1 architecture
and the five sequence diagrams. Six user types, a real PostgreSQL database, and every action writes to
that database.

- **Frontend** — Next.js 14 (App Router), server-rendered pages, hand-written CSS
- **Backend** — Next.js route handlers (one per DFD process step)
- **Database** — PostgreSQL through Prisma (19 tables)
- **Hosting** — Vercel + a free Postgres (Neon or Supabase)
- **Language** — English and Arabic, right-to-left, one translation table
- **Theme** — light and dark, switched from the header and remembered

## Links

| What | Where |
| --- | --- |
| Working website | https://alamein-hospital.vercel.app |
| Clickable UI prototype (30 screens) | https://alamein-hospital.vercel.app/prototype/index.html |
| Demo video, Arabic narration | https://alamein-hospital.vercel.app/demo/alamein-hospital-demo-ar.mp4 |
| Source code | https://github.com/anan1072006/alamein-hospital |

## Team

Fox Team, CSE251 Software Engineering, Alamein International University. One branch per member.

| Member | Branch |
| --- | --- |
| Anan Mohamed | `anan` |
| Mariam Ehab | `mariam` |
| Menna Abdallah | `menna` |
| Mohamed Khalid | `mohamed` |
| Noor-Eldin Medhat | `noor` |
| Youssef Mohamed Ali | `youssef` |

---

## Demo accounts

All accounts use the password **`Passw0rd!`**

| Role | Email | Lands on |
| --- | --- | --- |
| Patient | `sara.patient@clinic.test` | `/patient` |
| Receptionist | `reception@clinic.test` | `/reception` |
| Doctor | `doctor.card@clinic.test` | `/doctor` |
| Nurse | `nurse.card@clinic.test` | `/nurse` |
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

The step-by-step version is in [DEPLOY.md](DEPLOY.md). The short form:

1. **Create the database.** At [neon.tech](https://neon.tech) (or Supabase) create a free project and
   copy the connection string: `postgresql://user:password@ep-xxx.neon.tech/neondb?sslmode=require`.
2. **Import the repository** at [vercel.com](https://vercel.com) (Add New → Project).
3. **Set three environment variables**: `DATABASE_URL` (the string from step 1), `AUTH_SECRET` (any long
   random string) and `SEED_SECRET` (a word you choose, only needed to seed).
4. **Create the tables once**, from your own machine, against the same database:

   ```bash
   DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npx prisma db push
   ```

5. **Load the demo data** either locally with `npm run db:seed`, or in the browser through the guarded
   route:

   ```
   https://your-app.vercel.app/api/seed?secret=YOUR_SEED_SECRET
   ```

   The route answers 401 for a wrong or missing secret, 503 when `SEED_SECRET` is not set on the server,
   and 409 when the database already has data, so it can never wipe a live deployment.

> If you deploy to a serverless host, the Neon connection string must include `?sslmode=require`.
> Supabase users should use the **connection pooling** string (port 6543) as `DATABASE_URL`.

---

## Languages and theme

Every page ships in English and Arabic. The switch in the header flips the document to `dir="rtl"` and
remembers the choice in a cookie, and all the Arabic lives in one place, `lib/i18n.ts`, keyed either by a
translation key or by the English sentence itself. There are no Arabic strings scattered through the
pages. Dark and light mode work the same way through `lib/theme.ts` and the `data-theme` attribute.

The clickable prototype carries both switches as well, and its Arabic is generated from that same table,
so there is still only one place to edit a translation.

## Demo videos

| File | What it is | Length |
| --- | --- | --- |
| `public/demo/alamein-hospital-demo-ar.mp4` | Arabic narration over the Arabic interface, every page, the queue write and the database changing. Plays at https://alamein-hospital.vercel.app/demo/alamein-hospital-demo-ar.mp4 | 7:17 |
| `public/demo/alamein-hospital-demo-silent.mp4` | English interface with Arabic captions, same walkthrough, no audio. Plays at https://alamein-hospital.vercel.app/demo/alamein-hospital-demo-silent.mp4 | 4:39 |

---

## GitHub repository

The repository is public and carries one branch per team member, `anan`, `mariam`, `menna`, `mohamed`, `noor` and `youssef`, on top of `main`.

```bash
git init
git add .
git commit -m "Alamein Hospital platform: full implementation"
git branch -M main
git remote add origin https://github.com/<your-account>/<your-repo>.git
git push -u origin main

# one branch per member, named exactly as the member is named in the team list
for m in anan mariam menna mohamed noor youssef; do
  git branch "$m"
  git push origin "$m"
done
```

`scripts/push-to-github.sh` does the whole thing for you once you are logged in with `gh auth login`.

Commit messages matter for the marks, so let each member make at least two real commits on their own
branch (`git checkout anan`, edit something small, commit, push).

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

