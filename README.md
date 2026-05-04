# FinTrack

FinTrack is a modern personal finance platform for people who want full control over their money flow.  
Its core philosophy is: **"Visibility creates control."**  
When you can clearly see where your money goes, budgeting and saving become much easier.

## What this app does

- Track every transaction (income and expense)
- Plan monthly/weekly/yearly budgets by category
- Search and review transaction history quickly
- Set financial goals and monitor progress
- Analyze spending behavior with charts and summaries
- Support multiple currencies with conversion tools

## Who it is for

- Students managing limited budgets
- Freelancers with unstable income and business expenses
- Families tracking shared monthly costs
- Anyone wondering where salary disappears each month

## Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Material UI (components)
- Tailwind CSS (layout/styling helpers)
- Recharts (data visualization)
- Zustand (state management)
- Axios (API client)

### Backend
- NestJS (modular architecture)
- TypeScript
- PostgreSQL (Neon)
- TypeORM
- JWT authentication
- class-validator / class-transformer
- Swagger (API docs)

## Project Structure

- `frontend` - Next.js client app
- `backend` - NestJS REST API

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL database (Neon or local)



Create local files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Then fill your real values:

- `backend/.env`
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `JWT_EXPIRATION`
  - `PORT`
  - `CORS_ORIGIN`
- `frontend/.env.local`
  - `NEXT_PUBLIC_API_URL`

## Run Locally

Open two terminals.

### 1) Start backend

```bash
cd backend
npm install
npm run start:dev
```

Backend runs on `http://localhost:4000`  
Swagger docs: `http://localhost:4000/api/docs`

### 2) Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

## Build for production

```bash
cd backend && npm run build
cd frontend && npm run build
```

## Security Checklist for Public GitHub

- Keep `.env` files out of git (already handled in `.gitignore`)
- Commit only `.env.example` files
- Do not paste production credentials in code or README
- Rotate any credential that was ever exposed publicly
- Use a strong random `JWT_SECRET` in production
- Restrict `CORS_ORIGIN` to trusted domains

## Architecture Notes

The project follows clean and pragmatic architecture principles:

- **SOLID** - modules are focused by domain (`auth`, `transactions`, `budgets`, etc.)
- **KISS** - straightforward REST contracts and page-level state
- **DRY** - reusable API layer in frontend and shared DTO validation in backend
- **YAGNI** - only essential functionality is implemented for a stable MVP

