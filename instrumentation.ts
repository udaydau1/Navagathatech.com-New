export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    process.env.UPSTASH_REDIS_REST_URL ||= process.env.KV_REST_API_URL;
    process.env.UPSTASH_REDIS_REST_TOKEN ||= process.env.KV_REST_API_TOKEN;

    if (process.env.NODE_ENV === "production") {
      for (const name of ["JWT_SECRET", "OTP_HMAC_SECRET"]) {
        const value = process.env[name];
        if (!value || value.length < 32) {
          throw new Error(`${name} must be set and contain at least 32 characters.`);
        }
      }
      for (const name of ["RESEND_API_KEY", "TURNSTILE_SECRET_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"]) {
        const value = process.env[name]?.trim();
        if (!value || /^(your-|replace-with|placeholder)/i.test(value)) {
          throw new Error(`${name} must be set for the email forms.`);
        }
      }
      if (
        process.env.TURNSTILE_SECRET_KEY === "1x0000000000000000000000000000000AA" ||
        ["1x00000000000000000000AA", "1x00000000000000000000BB", "2x00000000000000000000AB", "2x00000000000000000000BB", "3x00000000000000000000FF"].includes(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "")
      ) {
        throw new Error("Cloudflare Turnstile test keys cannot be used in production.");
      }
      for (const name of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) {
        if (!process.env[name]) {
          throw new Error(`${name} must be set for serverless rate limiting.`);
        }
      }
    }
  }
}
