# Modular Store System

A full-stack modular ecommerce system built for a small retail store. It includes a customer-facing storefront, a protected admin dashboard, and a shared Convex backend.

## Features

### Storefront
- Responsive product catalog and product detail pages
- Persistent shopping cart with stock limits
- Checkout flow with customer name and phone
- Automated inventory reduction after a successful order
- Light and dark themes
- GSAP and Lenis-powered animations

### Admin dashboard
- Clerk authentication for protected access
- Product creation, editing, and deletion
- Order listing and fulfillment status updates
- Live product, order, pending-order, shipped-order, and revenue totals
- Shared UI components and theme controls

### Backend
- Convex tables for products and orders
- Public product queries and product mutations
- Order placement with stock validation
- Optional email notifications through Resend
- Optional n8n webhook integration

## Project structure

```text
.
├── apps/
│   ├── dashboard/       # Vite + React admin dashboard
│   └── storefront/      # Next.js customer storefront
├── convex/              # Convex schema, queries, mutations, and actions
├── packages/
│   ├── types/           # Shared TypeScript types
│   └── ui/              # Shared React UI and theme components
├── package.json         # npm workspaces and Turborepo commands
└── turbo.json           # Turborepo task configuration
```

## Tech stack

- Next.js 16, React 19
- Vite 6, React 19
- TypeScript
- Convex
- Clerk
- Turborepo and npm workspaces
- Tailwind CSS
- GSAP and Lenis
- Resend and n8n (optional integrations)

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- A [Convex](https://convex.dev) project
- A [Clerk](https://clerk.com) application for dashboard authentication
- Optional: a Resend API key and notification recipient

## Installation

From the repository root:

```bash
npm install
```

## Convex setup

Initialize and run Convex for local development:

```bash
npx convex dev
```

This creates or connects to a Convex deployment and provides the deployment URL used by the applications.

Set the following environment variable in the Convex dashboard under **Settings > Environment Variables**:

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Optional | Enables order notification emails |
| `NOTIFICATION_EMAIL` | Optional | Recipient for order notification emails |
| `N8N_WEBHOOK_URL` | Optional | Sends orders to an n8n webhook |

The n8n integration is currently disabled in `convex/orders.ts`.

Configure the Clerk JWT issuer in `convex/auth.config.ts` to match your Clerk application. The configured issuer must support the Convex application ID.

## Application environment variables

Copy the storefront example:

```bash
cp apps/storefront/env.local.example apps/storefront/.env.local
```

Set:

```dotenv
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Create `apps/dashboard/.env` if it does not exist:

```dotenv
VITE_CONVEX_URL=https://your-project.convex.cloud
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key
```

Never commit real deployment URLs or API keys to source control.

## Running locally

Start Convex and both applications:

```bash
# Terminal 1
npx convex dev

# Terminal 2
npm run dev
```

Turborepo starts the workspace development servers. The default ports are:

- Storefront: http://localhost:3000
- Dashboard: http://localhost:5173

You can also run an application directly:

```bash
npm run dev --workspace=storefront
npm run dev --workspace=dashboard
```

## Build and lint

Build every workspace:

```bash
npm run build
```

Lint every workspace:

```bash
npm run lint
```

## Core data model

### Products

Each product contains:
- Title and description
- Price and optional comparison price
- Images
- Category
- Stock quantity
- SKU

### Orders

Each order contains:
- Customer name and phone
- Total price
- Status
- Ordered product snapshots: product ID, title, quantity, and purchase price

Supported order statuses include `pending`, `processing`, `shipped`, `delivered`, and `cancelled`.

## Order flow

1. A customer adds an in-stock product to the persistent cart.
2. The checkout action validates required customer fields.
3. Convex verifies current stock and atomically reduces inventory.
4. The order is inserted with `pending` status.
5. The dashboard displays the order through a live Convex query.
6. An authenticated administrator can mark the order as shipped.
7. Optional Resend email or n8n notifications run after order creation.

## Deployment

Deploy the Convex backend with:

```bash
npx convex deploy
```

Deploy the Next.js storefront and Vite dashboard separately to your preferred hosting provider. Add the environment variables for each app to the hosting provider before deployment.
