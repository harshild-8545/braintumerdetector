# Brain Report Insight

A college project that lets users upload a brain MRI/CT image or an image of a brain report and receive an AI-generated, educational summary. It is not a medical diagnostic tool.

## Development

Requires Node.js and npm.

```sh
npm install
cp .env.example .env
# Set LOVABLE_API_KEY in .env to a valid server-side Lovable AI Gateway key.
npm run dev
```

The AI request runs on the server through `@lovable.dev/ai-gateway`; the key must never be added to client code or committed. For deployments, configure `LOVABLE_API_KEY` as a secret in the hosting provider's server/runtime environment. Adding the project to GitHub does not provide an AI key or deploy the app.

The current model is `openai/gpt-5.4-mini` to keep analysis costs lower. Gateway access and credits depend on the configured Lovable account.

Website: <https://harshild-8545.github.io/braintumerdetector/>

## Checks

```sh
npm test
npm run build
```

AI-generated summaries can be incorrect and must not be used to make healthcare decisions. Consult a qualified medical professional for interpretation of scans or reports.
