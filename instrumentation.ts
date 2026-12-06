export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "production") {
    for (const name of ["JWT_SECRET", "OTP_HMAC_SECRET"]) {
      const value = process.env[name];
      if (!value || value.length < 32) {
        throw new Error(`${name} must be set and contain at least 32 characters.`);
      }
    }
    for (const name of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) {
      if (!process.env[name]) {
        throw new Error(`${name} must be set for serverless rate limiting.`);
      }
    }
  }
}
