# Drizzle and Supabase

Set the server-only `DATABASE_URL` in `.env` to the PostgreSQL connection string. Run the commands from the project root. Local connections to the Supabase pooler use [Supabase's public CA](https://supabase.com/docs/guides/platform/ssl-enforcement) in `db/supabase-ca.crt` for certificate and hostname verification.

Import `withDb` from `@/db` in server code. It opens a connection for the callback and closes it afterward. Use `db.transaction` inside the callback for atomic updates.

```ts
import { withDb } from "@/db";

const user = await withDb((db) =>
  db.query.users.findFirst({
    columns: { id: true, role: true },
    where: (users, { eq }) => eq(users.id, userId),
  }),
);
```

The schema covers `public.users`, `public.auth_identities` and `public.sessions`. Maintain each table in its own file under `db/schema/` and export it from `index.ts`.

- `npm run db:pull` writes a fresh copy of the database definitions into the ignored `.drizzle/` folder for review. Copy intentional changes into the split source files.
- `npm run db:generate` compares the split definitions with the previous snapshot and writes migration files locally.
- `npm run db:check` checks migration history consistency.

The initial migration is a commented baseline for tables already present in Supabase. It does not create tables in an empty database. No command above applies migrations.
