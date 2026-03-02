# CitationKit

> AI brand visibility tracker for indie SaaS — know if ChatGPT/Perplexity/Gemini recommends you, for $9/mo.

## Products
- Live: [citationkit.threestack.io](https://citationkit.threestack.io)

## Stack
- Next.js 14 + TypeScript + TailwindCSS + shadcn/ui
- PostgreSQL + Drizzle ORM
- BullMQ + Upstash Redis (scan queue)
- OpenAI GPT-4o-mini + Perplexity Sonar
- Stripe billing + Resend email

## Monorepo
```
apps/web/        # Next.js dashboard + public site
apps/worker/     # BullMQ scan worker + cron scheduler
packages/db/     # Drizzle ORM schema
packages/scanner/ # AI scan engine
packages/config/ # Shared configs
```

## Setup
```bash
pnpm install
cp .env.example .env
pnpm dev
```
