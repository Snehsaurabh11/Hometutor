// Sends email (Resend) and WhatsApp (Meta Cloud API) messages. Each channel is off until its keys are
// in the environment. Server only: the keys have no NEXT_PUBLIC_ prefix, so never import this in a client component.
// Call it as after(() => notify(...)) so a slow or failed message never blocks or breaks the action itself.
// shortcut: best effort with no retry (dashboards stay the record); add a queue if missed messages become a problem.
import { site } from "./site.ts";
import { siteUrl } from "./url.ts";

export type Contact = { name?: string | null; email?: string | null; phone?: string | null };
export type Message = { subject: string; text: string; path: string };

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

async function post(channel: string, url: string, key: string, body: unknown) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return;
    // Only the provider's error code: its message can repeat the person's email or phone number.
    const err = await res.json().catch(() => null);
    console.error(`${channel} notification failed:`, res.status, err?.error?.code ?? err?.name ?? "");
  } catch (e) {
    console.error(`${channel} notification failed:`, e instanceof Error ? e.name : "unknown");
  }
}

export async function notify(to: Contact | null | undefined, msg: Message) {
  if (!to) return;
  const { RESEND_API_KEY, EMAIL_FROM, WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TEMPLATE } = process.env;
  const name = oneLine(to.name ?? "") || "there";
  const text = oneLine(msg.text);
  const sends: Promise<void>[] = [];

  if (to.email && RESEND_API_KEY && EMAIL_FROM) {
    sends.push(
      post("email", "https://api.resend.com/emails", RESEND_API_KEY, {
        from: EMAIL_FROM,
        to: [to.email],
        reply_to: site.email,
        subject: oneLine(msg.subject),
        // Plain text on purpose: names and messages typed by users can't become HTML.
        text: `Hello ${name},\n\n${text}\n\n${siteUrl()}${msg.path}\n\n${site.name}\n${site.phoneDisplay}`,
      }),
    );
  }

  if (to.phone && WHATSAPP_TOKEN && WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_TEMPLATE) {
    sends.push(
      post("whatsapp", `https://graph.facebook.com/v26.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`, WHATSAPP_TOKEN, {
        messaging_product: "whatsapp",
        to: `91${to.phone}`,
        type: "template",
        template: {
          name: WHATSAPP_TEMPLATE,
          language: { code: "en" },
          // Meta rejects line breaks in template values and limits the whole body to 1024 characters.
          components: [{ type: "body", parameters: [name, text.slice(0, 700)].map((t) => ({ type: "text", text: t })) }],
        },
      }),
    );
  }
  await Promise.all(sends);
}

export const notifyAdmin = (msg: Message) =>
  notify({ name: "Admin", email: process.env.ADMIN_NOTIFY_EMAIL || site.email, phone: process.env.ADMIN_NOTIFY_WHATSAPP }, msg);
