# nova-cs
Customer Support workspace for live chat, contact form requests, support email, agent queue and routing, response analytics, and chat widget settings

## What it is for
Support agents of a customer tenant use it all day to answer the customers of that tenant: live chat from the website widget, contact form requests, and support email in one queue. Managers see response times and workload and set up routing, business hours and the chat widget.

## Scope
**Owns:** conversation queue (accept, transfer, reply), contact form requests, support mailbox, routing and business hours, chat widget settings, response analytics. Later: tickets and canned answers.
**Does not own:** marketing email or campaigns, website content (`nova-wcm`), team and role administration (`nova-account`), the chat engine itself (chat service).

## Place in NovaCore
Product app. Intended backend: the chat service (and a mail path to be decided). Visitors reach it through the chat widget embedded in `nova-landing` or in a customer site.
Status: Mockup.

## Stack
Next.js 15 (App Router), React 18, TypeScript strict, TanStack Query, react-hook-form + zod, Tailwind, shared packages from `frontend-foundation` and `frontend-nextjs`. Mock-first: all data comes from an in-memory mock backend in `src/services/**/mock`; the backend will follow the contract defined by these screens.

## Run (WSL, Node 22, Yarn 4)
```bash
yarn install
cp .env.example .env.local   # AUTH_MODE=mock for the local demo
yarn dev                     # http://localhost:3004
yarn typecheck && yarn lint && yarn test && yarn build
yarn format
```

## Run against the local backend
`yarn start` (production build) needs `API_BASE_URL=http://localhost:5000` in `.env`, otherwise sign-in answers "API proxy is not configured". For a real sign-in set `AUTH_MODE=accounts` and either `TENANT_CLIENT_KEY` (fixed tenant) or leave it empty to pick a tenant at sign-in (needs `APP_CODE`). Port 3004.

## Demo sign-in (`AUTH_MODE=mock`, never accepted in production builds)
`lead` (everything), `agent` (answer chats and requests), `viewer` (read only).
Any non-empty password works. Use the profile menu to reset demo data.

## Docs and tasks
`Tasks/README.md` lists open work. Docs live in `local-docs/`.
