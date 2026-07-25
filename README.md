# HostelHub

HostelHub manages a shared hostel food fund: member contributions, absences, purchases, repayments, and monthly balances.

## Getting Started

First, run the development server:

```bash
npm.cmd run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. Run `npx prisma migrate deploy` before production startup.

## Roles

- **Admin** creates and deactivates accounts, and can manage all funds.
- **Treasurer** generates contributions, records payments, repays purchase claims, and closes months.
- **Member** records their own leave and purchase claims.

Contribution calculation is zero for a full-month absence, half fee for 1–14 hostel days, and full fee for 15+ days.

## Deployment

SQLite is appropriate for local use only. For Vercel or another multi-instance host, change Prisma to PostgreSQL (for example Neon or Supabase) and configure `DATABASE_URL`, `NEXTAUTH_URL`, and `NEXTAUTH_SECRET` in the host's environment variables. Do not commit `.env`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
