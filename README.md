# ORION AI

ORION AI is a single-assistant web application built with Next.js App Router, React 19, TypeScript, and Tailwind CSS v4. Its TypeScript Core Engine supports external OpenAI-compatible providers and local Ollama models through a shared adapter interface.

## Requirements

- Node.js 22 or later
- A dedicated Supabase project for ORION AI
- One configured model provider

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment

Configure Supabase using the project's URL and publishable key:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Choose one model provider.

External OpenAI-compatible API:

```env
ORION_MODEL_PROVIDER=external
ORION_MODEL_BASE_URL=
ORION_MODEL_API_KEY=
ORION_MODEL_NAME=
```

Local Ollama:

```env
ORION_MODEL_PROVIDER=local
ORION_LOCAL_MODEL_URL=http://127.0.0.1:11434
ORION_LOCAL_MODEL_NAME=
```

Provider secrets must remain server-side. Never prefix them with NEXT_PUBLIC_, commit them, or expose a Supabase service-role key to the browser.

## Database

The initial schema and Row Level Security policies are in:

supabase/migrations/202612250001_orion_initial_schema.sql

Apply this migration only to a dedicated ORION Supabase project after verifying the target project. Do not apply it to the separate ASTRA project.

## Authentication

The current sign-in flow uses Supabase email OTP. Configure the Supabase Auth site URL and redirect allow-list to include the local and deployed ORION URLs, including /auth/callback.

## Verification

```bash
npm run lint
npm run typecheck
npm run build
```

GitHub Actions runs these checks on the foundation branch and pull requests to main.

## Current scope

The current foundation includes authentication scaffolding, persisted chat history, user-controlled memory endpoints, a TypeScript orchestrator, intent/context handling, provider adapters, and a tool registry foundation.

Web search, file analysis, image/video generation, and social publishing still require their dedicated tool integrations. Social publishing must require explicit user approval. Do not treat an unimplemented capability as active.

## Deployment

Deploy through Vercel after the dedicated Supabase project, environment variables, and model provider are configured. Test the preview deployment before promoting it to production.