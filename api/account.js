import { neon } from "@neondatabase/serverless";
import { z } from "zod";
const auth =
    "https://ep-steep-hall-bjyxadnp.neonauth.c-3.eu-west-2.aws.neon.tech/neondb/auth",
  origin = "https://form-workout-beta.vercel.app";
const token = "__Secure-neon-auth.session_token";
const text = z.string().max(1000),
  id = z.number().int().nonnegative();
const metric = z.union([
  z.string().regex(/^([0-9]+(\.[0-9]*)?|\.[0-9]+)?$/),
  z.number().nonnegative(),
]);
const workout = z.object({
  name: text,
  unit: z.enum(["kg", "lb"]),
  goal: text.optional(),
  plan: id.optional(),
  time: id,
  items: z.array(
    z.object({
      id,
      sets: z.array(
        z.object({ reps: metric, weight: metric, done: z.boolean() }),
      ),
    }),
  ),
});
const safe = text.refine((v) => !/[<>"&]/.test(v));
const backup = z
  .object({
    logs: z.array(workout),
    plans: z.array(
      z.object({
        name: text,
        id,
        date: z.string().regex(/^\d{4}-\d\d-\d\d$/),
        freq: z.enum(["Daily", "Weekly", "Monthly"]),
        ids: z.array(id),
      }),
    ),
    custom: z.array(
      z.object({
        kit: z.array(safe),
        row: z.tuple([
          text,
          text,
          text,
          z.array(text),
          z.array(text),
          z.array(text),
          z.enum([
            "weight_reps",
            "duration",
            "reps_only",
            "distance_duration",
            "weight_duration",
          ]),
        ]),
      }),
    ),
  })
  .refine((b) =>
    [
      ...b.plans.flatMap((p) => p.ids),
      ...b.logs.flatMap((l) => l.items.map((x) => x.id)),
    ].every((i) => i < 801 || (i >= 10000 && i < 10000 + b.custom.length)),
  );
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const error = (status, message) =>
    res.status(status).json({ error: message });
  if (
    req.method !== "POST" ||
    req.headers.origin !== origin ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return error(
      403,
      "Open FORM from the installed app or its official web address.",
    );
  try {
    const { action, email, code, version, data } = req.body;
    const session = req.headers.cookie
      ?.split(/; */)
      .find((x) => x.startsWith(token + "="));
    const request = (route, body) =>
      fetch(auth + "/" + route, {
        method: body ? "POST" : "GET",
        headers: {
          origin,
          "Content-Type": "application/json",
          ...(session ? { cookie: session } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(12000),
      });
    const clear = () =>
      res.setHeader(
        "Set-Cookie",
        token + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
      );
    if (action === "logout") {
      clear();
      if (session) await request("sign-out", {}).catch(() => {});
      return res.json({});
    }
    if (action === "send" || action === "verify") {
      if (!z.email().safeParse(email).success)
        return error(400, "Check your email address.");
      const verify = action === "verify";
      if (verify && !/^\d{6}$/.test(code))
        return error(400, "Enter the six-digit code.");
      const r = await (verify
        ? request("sign-in/email-otp", { email, otp: code })
        : request("email-otp/send-verification-otp", {
            email,
            type: "sign-in",
          }));
      if (!r.ok)
        return error(
          400,
          r.status === 429
            ? "Please wait before requesting another code."
            : verify
              ? "Code expired or invalid. Request a new one."
              : "Unable to send a code. Try again later.",
        );
      if (verify) {
        const cookie = r.headers
          .getSetCookie()
          .find((v) => v.startsWith(token + "="));
        if (!cookie) return error(502, "Sign-in could not be confirmed.");
        res.setHeader(
          "Set-Cookie",
          cookie.split(";")[0] +
            "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800",
        );
      }
      return res.json({ ok: true });
    }
    if (!session) return res.json({ guest: true });
    const r = await request("get-session");
    if (!r.ok) return error(503, "Please retry the connection.");
    const user = (await r.json())?.user;
    if (!user?.emailVerified) {
      clear();
      return res.json({ guest: true });
    }
    const sql = neon(process.env.FORM_DATABASE_URL);
    const uid = user.id;
    if (action === "trial") {
      await sql`INSERT INTO form_members(id,trial_started,plus_until) VALUES(${uid},now(),now()+interval '14 days') ON CONFLICT(id) DO UPDATE SET trial_started=now(),plus_until=now()+interval '14 days' WHERE form_members.trial_started IS NULL AND (form_members.plus_until IS NULL OR form_members.plus_until<=now())`;
    }
    if (action === "backup") {
      const parsed = backup.safeParse(data);
      if (!parsed.success || JSON.stringify(data).length > 1000000)
        return error(
          400,
          "Could not back up this data. Your local copy is unchanged.",
        );
      const changed =
        await sql`UPDATE form_members SET backup=${JSON.stringify(parsed.data)}::jsonb,version=version+1,updated_at=now() WHERE id=${uid} AND plus_until>now() AND version=${version} RETURNING version`;
      if (!changed.length)
        return error(
          409,
          "Check Plus access or reload to see your latest backup.",
        );
    }
    if (action === "restore") {
      const [row] = await sql`SELECT backup FROM form_members WHERE id=${uid}`;
      if (!row?.backup) return error(404, "No backup found.");
      return res.json({ data: backup.parse(row.backup) });
    }
    if (action === "remove")
      await sql`UPDATE form_members SET backup=null,version=version+1,updated_at=null WHERE id=${uid} AND version=${version}`;
    const [row] =
      await sql`SELECT trial_started,plus_until,plus_until>now() AS active,version,updated_at FROM form_members WHERE id=${uid}`;
    return res.json({ email: user.email, active: false, ...row });
  } catch {
    return error(
      503,
      "Account service unavailable. Your device data is unchanged.",
    );
  }
}
