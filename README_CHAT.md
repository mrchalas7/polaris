# Chat / Gemini Proxy

This project includes a minimal Express proxy that forwards chat/generation requests to a Gemini-compatible REST endpoint. The proxy keeps your API key off the frontend.

Setup

1. Copy `.env.example` to `.env` and fill the values:

```bash
cp .env.example .env
# edit .env and set GEMINI_API_URL and GEMINI_API_KEY
```

2. Install dependencies for the proxy and run it (in a separate terminal):

```bash
cd server
npm init -y
npm install express express-rate-limit helmet cors
node index.js
```

3. From the frontend, the `ChatWidget` will POST to `/api/chat`. If you run the proxy on a different port in development, either run it behind a reverse proxy or update the `fetch` URL in `src/components/ChatWidget.jsx` to point to `http://localhost:5002/api/chat`.

Security notes

- Never commit your API key. Use environment variables or secret manager in production.
- The proxy only forwards requests — you should validate and sanitize inputs before sending to the real API in production.
