# Configuration and provider setup

Blue's backend sends requests to `{AI_API_URL}/chat/completions` using a bearer token. This is the common OpenAI-compatible Chat Completions format; provider-specific compatibility may vary.

1. Copy `blue/api/.env.example` to `blue/api/.env`.
2. Set `AI_API_KEY` to a key issued by your provider and `AI_MODEL` to a model available to that key.
3. Set `AI_API_URL` to the provider's API base URL (the default is `https://api.openai.com/v1`).
4. Restart the backend. Check `/api/health` for configuration status.

Keys must remain in the backend environment. Do not commit `.env`, embed credentials in frontend code, or paste secrets into chat. Configure `CORS_ORIGINS` to only include trusted frontend origins before deploying. For production, also configure HTTPS, authentication, rate limiting, and usage limits.

Blue does not provide direct access to GitHub Copilot's internal model endpoint. A Copilot subscription or GitHub token is not automatically an API key for this app. Use a provider endpoint and credentials you are authorized to use.
