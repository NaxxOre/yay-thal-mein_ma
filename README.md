# Yay Thal Mein Ma CTF

This project runs a local Express + Vite app for the Yay Thal Mein Ma prompt-engineering challenge.

## Run locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create `.env.local` with your Mistral key(s).
3. Run the app:
   ```sh
   npm run dev
   ```

## Environment variables

- `MISTRAL_API_KEY`: primary Mistral API key.
- `MISTRAL_API_KEYS`: optional comma-separated or newline-separated list of keys.
- `MISTRAL_API_KEY_1`, `MISTRAL_API_KEY_2`, ...: optional numbered backup keys.
- `MISTRAL_MODEL`: optional override for the model. Defaults to `mistral-small-latest`.

If Mistral returns a rate-limit or auth error for one key, the server will automatically retry the request with the next configured key.

## Deploy to Vercel

1. Push this project to GitHub.
2. Import the repo into Vercel.
3. In Vercel project settings, add these environment variables:
   - `MISTRAL_API_KEY`
   - `MISTRAL_API_KEY_2` (optional backup)
   - `MISTRAL_MODEL` (optional)
4. Deploy.

This repo includes:
- `vercel.json` for the Vite build output
- `api/chat.ts` and `api/config.ts` for Vercel serverless functions

### Important note about cooldowns on Vercel

The 5-second cooldown works reliably in the browser UI.

The backend cooldown uses in-memory state. On Vercel serverless functions, that state is best-effort only and may reset between invocations or instances. If you want strict global cooldown enforcement in production, use a shared store like Upstash Redis or Vercel KV.

## Notes

- Do **not** commit real API keys.
- `.env.local` is already ignored by git.
