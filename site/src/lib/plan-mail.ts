import { createHmac, randomBytes } from "node:crypto";

export function mailConfig() {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return null;
  const {
    AHASEND_ACCOUNT_ID: account,
    AHASEND_API_KEY: key,
    PLAN_REDIS_URL: redis,
    PLAN_REDIS_TOKEN: token,
    PLAN_HASH_SECRET: secret,
  } = process.env;
  if (!account || !key || !redis?.startsWith("https://") || !token || !secret || secret.length < 32) return null;
  return { account, key, redis, token, secret };
}

export type MailConfig = NonNullable<ReturnType<typeof mailConfig>>;
export const planLifetime = 7 * 86400;
export const ticket = () => randomBytes(32).toString("hex");
export const digest = (config: MailConfig, value: string) =>
  createHmac("sha256", config.secret).update(value).digest("hex");

export async function command(config: MailConfig, ...args: (string | number)[]) {
  const res = await fetch(config.redis, {
    method: "POST",
    headers: { Authorization: "Bearer " + config.token, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error("Storage unavailable");
  const data = await res.json();
  if (data.error || !("result" in data)) throw new Error("Storage command failed");
  return data.result;
}

// Shared across serverless instances. No raw addresses in keys. Fail closed.
export async function reserve(config: MailConfig, email: string, ip: string) {
  const keys = ["ip:" + digest(config, ip), "email:" + digest(config, email.toLowerCase()), "total"];
  const script = `
    for i,k in ipairs(KEYS) do
      if tonumber(redis.call('GET',k) or '0') >= tonumber(ARGV[i]) then return 0 end
    end
    for i,k in ipairs(KEYS) do
      if redis.call('INCR',k) == 1 then redis.call('EXPIRE',k,tonumber(ARGV[i+3])) end
    end
    return 1`;
  return (
    (await command(
      config,
      "EVAL",
      script,
      3,
      ...keys.map((k) => "plan:limit:" + k),
      5,
      3,
      30,
      3600,
      86400,
      86400,
    )) === 1
  );
}

// Only editorial text and a first-party link enter an email. Never relay
// visitor-controlled copy or links to a recipient who hasn't verified ownership.
export async function deliver(config: MailConfig, email: string, id: string, text: string) {
  const res = await fetch(
    "https://api.ahasend.com/v2/accounts/" + encodeURIComponent(config.account) + "/messages",
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + config.key,
        "Content-Type": "application/json",
        "Idempotency-Key": id,
      },
      body: JSON.stringify({
        from: { name: "Tracy at Tracert", email: "tracy@tracert.site" },
        tracking: { open: false, click: false },
        retention: { metadata: 1, data: 0 },
        recipients: [{ email }],
        subject: "Your Tracert launch plan",
        text_content: text,
      }),
    },
  );
  if (!res.ok) throw new Error("Mail request failed");
  const receipt = await res.json();
  if (!receipt.data?.[0]?.id || receipt.data[0].status !== "queued" || receipt.data[0].error)
    throw new Error("Message not accepted");
}
