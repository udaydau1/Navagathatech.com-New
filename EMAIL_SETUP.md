# Email configuration

Website messages use the Resend API, as in the Vercel deployment source. Enquiries go from `contact@navagathatech.com` to `info@navagathatech.com`; applications go from `contact@navagathatech.com` to `hr@navagathatech.com`. The application acknowledgement uses `no_reply@navagathatech.com` as its From address, matching the deployed source.

For local testing, set `RESEND_API_KEY` in `.env.local`. Use the existing Resend API key from the Vercel project environment; never commit it or share it in chat. Both From addresses must be verified sender identities in that Resend account. Restart the local server after setting the key.

Cloudflare Turnstile protects the public forms. Create a widget for the production hostnames, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`, and configure the existing rate-limit and authentication variables shown in `.env.example`. Local development can use Cloudflare's published test key pair; production must use real keys.

Never commit `.env.local` or expose server credentials through `NEXT_PUBLIC_` variables. Do not paste API keys into source control, chat, logs, or screenshots.
