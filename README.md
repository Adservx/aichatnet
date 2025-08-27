# AI Chat (React + Vite)

Simple chat UI wired to OpenRouter free models.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Use a free API

This app talks to OpenRouter’s Chat Completions API.

1. Create a free API key: visit `https://openrouter.ai/keys` and generate a key.
2. In the app header, paste your key into the “OpenRouter API Key” field.
3. Keep the default model “OpenRouter Auto” or pick a free model from the dropdown.

Notes:
- Your key is stored in `localStorage` only on your device.
- No server is required; requests go directly from the browser to OpenRouter.

## Build

```bash
npm run build
npm run preview
```
