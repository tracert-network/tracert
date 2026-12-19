import { z } from "zod";
import { after } from "next/server";
import { accessNote, directoryGuide, isGuide, productURL, recommendations } from "@/lib/launch-plan";
import { command, deliver, digest, mailConfig, planLifetime, reserve, ticket } from "@/lib/plan-mail";
import { callerFromHeaders, sendServerEvents } from "@/lib/analytics";
import { isEntry, planEvent } from "@/lib/launch-plan";
import { SITE_ORIGIN } from "@/lib/registry";

export const runtime = "nodejs";
function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const input = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("send"),
      email: z.email().max(254),
      updates: z.boolean(),
      url: z.string().max(400),
      entry: z.string().max(80).optional(),
      guide: z.string().max(80),
    })
    .strict(),
  z
    .object({ action: z.enum(["read", "confirm", "unsubscribe"]), id: z.string().regex(/^[0-9a-f]{64}$/) })
    .strict(),
]);

export async function POST(request: Request) {
  // Next may normalize the local request URL to localhost even for 127.0.0.1.
  const origin =
    process.env.VERCEL_ENV === "production"
      ? SITE_ORIGIN
      : new URL(request.url).protocol + "//" + request.headers.get("host");
  if (
    request.headers.get("origin") !== origin ||
    !request.headers.get("content-type")?.startsWith("application/json")
  ) {
    return reply({}, 403);
  }
  const size = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(size) || size < 1 || size > 4096) return reply({}, 413);
  const data = input.safeParse(await request.json().catch(() => null));
  if (!data.success) return reply({}, 400);
  const config = mailConfig();
  if (!config) return reply({}, 503);
  const body = data.data;
  const record = (...events: ReturnType<typeof planEvent>[]) => {
    const caller = callerFromHeaders(request.headers);
    after(() => sendServerEvents(caller, events));
  };
  try {
    if (body.action !== "send") {
      const key = "plan:copy:" + digest(config, body.id);
      if (body.action === "unsubscribe") {
        const rawSubscriber = await command(config, "GETDEL", "plan:subscriber:" + digest(config, body.id));
        if (rawSubscriber) {
          const { entry, guide } = JSON.parse(rawSubscriber);
          const removed = entry ?? guide;
          if (isEntry(removed)) record(planEvent("launch_plan_unsubscribed", removed));
        }
        return reply({ ok: true });
      }
      const raw = await command(config, "GET", key);
      if (!raw) return reply({}, 410);
      const { guide, url, email, requestedAt, removal, entry = guide } = JSON.parse(raw);
      if (!isEntry(entry)) return reply({}, 410);
      if (body.action === "read") return reply({ guide, url, entry, pending: Boolean(email), removal });
      if (!email) return reply({}, 409);
      // Only a deliberate POST from the emailed plan confirms the opt-in.
      // One active subscription per recipient and product. Keep the removal
      // token separate from the expiring plan.
      const remove = ticket();
      const subscriber = "plan:subscriber:" + digest(config, remove);
      const value = JSON.stringify({
        email,
        url,
        guide,
        requestedAt,
        entry,
        confirmedAt: new Date().toISOString(),
        consent: "matching-opportunities-v1",
        unsubscribe: SITE_ORIGIN + "/launch-plan#unsubscribe=" + remove,
      });
      const saved = await command(
        config,
        "EVAL",
        `
        if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 0 end
        local old = redis.call('GET',KEYS[2])
        local replaced = old and redis.call('DEL',old) == 1
        redis.call('SET',KEYS[2],KEYS[3],'EX',31536000)
        redis.call('SET',KEYS[3],ARGV[2],'EX',31536000)
        redis.call('SET',KEYS[1],ARGV[3],'KEEPTTL')
        return replaced and 2 or 1`,
        3,
        key,
        "plan:index:" + digest(config, email.toLowerCase() + "|" + url),
        subscriber,
        raw,
        value,
        JSON.stringify({ guide, url, entry, removal: remove }),
      );
      if (saved !== 1 && saved !== 2) return reply({}, 409);
      if (saved === 1) record(planEvent("launch_plan_confirmed", entry));
      return reply({ ok: true, remove });
    }
    const { guide, email, updates, entry = guide } = body;
    const url = productURL(body.url);
    if (!url || !isGuide(guide) || !isEntry(entry)) return reply({}, 400);
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "local";
    if (!(await reserve(config, email, ip))) return reply({}, 429);
    const id = ticket();
    const key = "plan:copy:" + digest(config, id);
    await command(
      config,
      "SET",
      key,
      JSON.stringify({
        guide,
        url,
        entry,
        ...(updates && {
          email,
          requestedAt: new Date().toISOString(),
        }),
      }),
      "EX",
      planLifetime,
    );
    const steps = recommendations(guide, url).map(
      (step, i) => i + 1 + ". " + step.name + "\n" + step.why + "\n" + step.source,
    );
    const link = (process.env.NODE_ENV === "development" ? origin : SITE_ORIGIN) + "/launch-plan#plan=" + id;
    try {
      await deliver(
        config,
        email,
        id,
        [
          "Your private plan and drafts are available for seven days. Keep this link private.",
          link,
          ...(guide === directoryGuide ? [accessNote] : []),
          ...steps,
          updates
            ? "To receive matching opportunities, confirm updates on your plan. Otherwise you won’t be subscribed."
            : "This is a one-time email. You haven’t been subscribed.",
          "If you didn’t request this plan, you can ignore it. Questions? support@tracert.site",
        ].join("\n\n"),
      );
    } catch {
      await command(config, "DEL", key);
      return reply({}, 502);
    }
    record(
      planEvent("launch_plan_requested", entry),
      ...(updates ? [planEvent("launch_plan_opt_in_requested", entry)] : []),
    );
    return reply({ ok: true });
  } catch {
    return reply({}, 502);
  }
}
