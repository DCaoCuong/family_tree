# 🏠 Family Tree Platform

> Nền tảng Quản lý Gia phả cho các Dòng họ Việt Nam

## Tech Stack

- **Monorepo**: Turborepo + pnpm
- **Backend**: NestJS + Drizzle ORM + PostgreSQL
- **Frontend**: Next.js 16 (App Router)
- **Mobile**: React Native + Expo

## Getting Started

```bash
# Install dependencies
pnpm install

# Setup database (generate migrations)
pnpm db:generate

# Push to database
pnpm db:push

# Start development
pnpm dev
```

## Project Structure

```
family-tree/
├── apps/
│   ├── api/          # NestJS backend
│   ├── web/          # Next.js frontend
│   └── mobile/       # Expo mobile app
├── packages/
│   ├── database/     # Drizzle ORM schema
│   ├── shared/       # Shared types & utils
│   ├── ui/           # Shared UI components
│   └── config/       # Shared configs
└── docs/             # Documentation
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in dev mode |
| `pnpm build` | Build all apps |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | Type check all packages |
| `pnpm db:studio` | Open Drizzle Studio |

## Database

Using **Drizzle ORM** for type-safe database access:

```typescript
import { db, users, tenants } from '@repo/database';

// Query with type safety
const result = await db
  .select()
  .from(users)
  .where(eq(users.email, 'example@mail.com'));
```

## License

Private - All rights reserved
