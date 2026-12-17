// Attendance codes for HomeTutorsWorld. Runs as a Supabase Edge Function (index.ts); plain web APIs only,
// so the same file is tested with Node (handler.test.ts).
//
//   { action: "arrive", tuition_id }        tutor: open today's class and make a code for the parent
//   { action: "codes" }                     parent: codes waiting for them right now
//   { action: "verify", session_id, code }  tutor: check the code the parent read out
//
// The code is never stored: the database keeps an HMAC of it (to check) and an AES-GCM copy (to show the parent),
// both keyed with ATTENDANCE_OTP_SECRET, which lives only in the function's secrets.

export type Env = { url: string; serviceKey: string; secret: string };

const enc = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// 6 random digits, without modulo bias.
export function newCode(): string {
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n); while (n[0] >= 4_294_000_000);
  return String(n[0] % 1_000_000).padStart(6, "0");
}

async function hmac(secret: string, text: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}
async function boxKey(secret: string) {
  const raw = await crypto.subtle.digest("SHA-256", enc.encode(`box:${secret}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
// The class id is part of both, so a code or box from one class is useless for another.
export const codeHash = (secret: string, session: number, code: string) => hmac(secret, `${session}:${code}`);
export async function seal(secret: string, session: number, code: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(String(session)) }, await boxKey(secret), enc.encode(code));
  return `${b64(iv)}.${b64(ct)}`;
}
export async function open(secret: string, session: number, box: string) {
  const [iv, ct] = box.split(".").map(unb64);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: enc.encode(String(session)) }, await boxKey(secret), ct);
  return new TextDecoder().decode(pt);
}

export async function handle(req: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> {
  if (req.method !== "POST") return json(405, { error: "method" });
  if (!env.url || !env.serviceKey || (env.secret ?? "").length < 32) return json(500, { error: "not_configured" });

  // Who is calling: ask Supabase Auth about the login token they sent.
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "sign_in" });
  const who = await fetcher(`${env.url}/auth/v1/user`, { headers: { apikey: env.serviceKey, authorization: `Bearer ${token}` } });
  if (!who.ok) return json(401, { error: "sign_in" });
  const userId = String(((await who.json()) as { id?: string }).id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return json(401, { error: "sign_in" });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json(400, { error: "bad_request" });
  }

  // Service-role calls to the att_* database functions (no one else may run them).
  const rpc = async (fn: string, args: Record<string, unknown>) => {
    const headers: Record<string, string> = { apikey: env.serviceKey, "content-type": "application/json" };
    if (!env.serviceKey.startsWith("sb_")) headers.authorization = `Bearer ${env.serviceKey}`;
    const r = await fetcher(`${env.url}/rest/v1/rpc/${fn}`, { method: "POST", headers, body: JSON.stringify(args) });
    const data = await r.json().catch(() => null);
    if (!r.ok) throw new Error(String((data as { message?: string } | null)?.message ?? "db"));
    return data;
  };
  const id = (v: unknown) => (Number.isSafeInteger(v) && (v as number) > 0 ? (v as number) : null);
  const KNOWN = ["not_your_class", "already_verified", "too_many_codes"];

  try {
    if (body.action === "arrive") {
      const tuition = id(body.tuition_id);
      if (!tuition) return json(400, { error: "bad_request" });
      const session = (await rpc("att_open", { p_tutor: userId, p_tuition: tuition })) as number;
      const code = newCode();
      const expires = await rpc("att_set_otp", { p_session: session, p_hash: await codeHash(env.secret, session, code), p_box: await seal(env.secret, session, code) });
      return json(200, { session_id: session, expires_at: expires });
    }

    if (body.action === "codes") {
      const rows = (await rpc("att_parent_codes", { p_parent: userId })) as { session_id: number; student_label: string; tutor_name: string | null; otp_box: string; expires_at: string }[];
      const codes = await Promise.all(
        rows.map(async (r) => ({ session_id: r.session_id, student_label: r.student_label, tutor_name: r.tutor_name, expires_at: r.expires_at, code: await open(env.secret, r.session_id, r.otp_box) })),
      );
      return json(200, { codes });
    }

    if (body.action === "verify") {
      const session = id(body.session_id);
      const code = String(body.code ?? "");
      if (!session || !/^\d{6}$/.test(code)) return json(400, { error: "bad_code" });
      const result = String(await rpc("att_check", { p_tutor: userId, p_session: session, p_hash: await codeHash(env.secret, session, code) }));
      const [status, left] = result.split(":");
      return json(200, { result: status, ...(left && { tries_left: Number(left) }) });
    }

    return json(400, { error: "bad_request" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (KNOWN.includes(msg)) return json(409, { error: msg });
    console.error("attendance failed:", msg);
    return json(500, { error: "failed" });
  }
}
