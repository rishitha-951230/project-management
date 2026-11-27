<div align="center">
  <h1><img src="https://project-management-gs.vercel.app/favicon.ico" width="20" height="20" alt="Network Project Management favicon">
   Network Project Management</h1>
  <p>Project tracking backed by Neon PostgreSQL, with Auth0 sign-in.</p>
  <p>
    <a href="https://github.com/GreatStackDev/project-management/blob/main/LICENSE.md"><img src="https://img.shields.io/github/license/GreatStackDev/project-management?style=for-the-badge" alt="License"></a>
    <a href="https://github.com/GreatStackDev/project-management/pulls"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge" alt="PRs Welcome"></a>
    <a href="https://github.com/GreatStackDev/project-management/issues"><img src="https://img.shields.io/github/issues/GreatStackDev/project-management?style=for-the-badge" alt="GitHub issues"></a>
  </p>
</div>

---

## 📖 Table of Contents

- [✨ Features](#-features)
- [🛠️ Tech Stack](#-tech-stack)
- [🚀 Getting Started](#-getting-started)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)

---

## 📝 Features <a name="-features"></a>

- **Project tracking:** Manage scope, proposal, implementation, and closure statuses with conditional checklist steps.
- **Dashboard:** View project totals, pending organizations, locations, and overdue projects.
- **Project lists:** Search all project fields and combine status, sub-status, location, pending organization, assignee, invoicing, and overdue filters.
- **Excel workflows:** Review and import multiple `.xlsx` or `.xls` projects, prevent duplicate project numbers, and export the currently filtered results to `.xlsx`.
- **Project dates:** Track project start, proposal submission, and PO received dates independently.
- **Team views:** Review assignments and find active work assigned to the signed-in member.
- **Access control:** Restrict sign-in to the configured email allowlist and assign Admin or Member roles.

Prisma Client uses the Neon adapter's client engine, avoiding native query-engine DLL replacement during generation on Windows.

## 🛠️ Tech Stack <a name="-tech-stack"></a>

- **Framework:** Next.js App Router
- **Database:** Neon PostgreSQL with Prisma
- **Authentication:** Auth0 with Auth.js
- **Styling:** Tailwind CSS

## 🚀 Getting Started <a name="-getting-started"></a>

Copy `.env.example` to `.env` and configure the required values:

- `DATABASE_URL`: Neon PostgreSQL connection string (keep it server-side; never use a `NEXT_PUBLIC_` prefix).
- `AUTH_SECRET` (or `AUTH0_SECRET`): a long random secret (`npx auth secret` can generate one).
- Auth0 credentials: either `AUTH_AUTH0_ID`, `AUTH_AUTH0_SECRET`, and `AUTH_AUTH0_ISSUER`, or `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, and `AUTH0_DOMAIN`. `APP_BASE_URL` is used as `AUTH_URL` when `AUTH_URL` is not set. Add `http://localhost:3000/api/auth/callback/auth0` as an allowed callback URL for local development; use your Vercel domain for production. Sign-out clears the Auth0 SSO session without using a post-logout redirect URL.
- `AUTH_ALLOWED_EMAILS`: comma-separated email addresses allowed to sign in. Sign-in is denied if this list is empty, so add the approved users here.
- `ADMIN_EMAILS`: comma-separated addresses assigned the `ADMIN` role. Every admin address must also be in `AUTH_ALLOWED_EMAILS`; other allowed users receive `MEMBER`.
- When Auth0 credentials are not configured, `next dev` automatically uses a local test user. Set `DEV_AUTH_BYPASS=true` to force that local test user when Auth0 is configured. This bypass is never used in production or on Vercel.

Install dependencies and initialize the database schema:

```bash
npm install
npm run db:push
```

Review and back up an existing Neon database before running `db:push`; it synchronizes the schema and may ask to apply destructive changes if the database contains unrelated tables.

Then run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Configure the same environment variables in Vercel before deploying; the production Auth0 callback URL is `https://YOUR_DOMAIN/api/auth/callback/auth0`.

The application UI and routes are in the `app/` directory.

New projects require a start date. Project Number and Proposal Submission Date are optional so existing records remain valid. Overdue tracking uses 10 days for Scope Understanding, 20 days for Proposal, and 30 days after the PO received date for WIP by HCL. When applying the updated Prisma schema, review the proposed database changes and preserve existing data.

---

## 🤝 Contributing <a name="-contributing"></a>

We welcome contributions! Please see our [CONTRIBUTING.md](./CONTRIBUTING.md) for more details on how to get started.

---

## 📜 License <a name="-license"></a>

This project is licensed under the MIT License. See the [LICENSE.md](./LICENSE.md) file for details.
# project-management
