# AI ASTRA

AI ASTRA is a responsive AI chat interface built with Next.js App Router, React 19, TypeScript, and Tailwind CSS v4.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Connect the AI Core Engine

The chat API runs on the server at `/api/chat`. Set this environment variable in the deployment environment:

```bash
ASTRA_CORE_ENGINE_URL=https://your-secure-core-engine-endpoint
```

The endpoint must accept a POST request with JSON `{ "messages": [{ "role": "user" | "assistant", "content": "..." }] }` and return JSON containing a string field named `reply`, `response`, or `text`.

Without the environment variable, the app clearly displays demo mode. The endpoint URL is never exposed to the browser.

## Important production work

Before public launch, secure the Core Engine endpoint with authentication and request verification, add rate limiting and abuse protection, configure privacy-conscious logging, and test the upstream response contract. Do not use an unsecured public webhook as a production endpoint.

## Deploy

Import this repository into Vercel, configure the environment variable, and deploy.
