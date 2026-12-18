import { btn, card, h2, input, label } from "@/components/admin/ui";
import { SubmitButton } from "@/components/SubmitButton";

export type TutorMessage = { id: number; created_at: string; from_admin: boolean; body: string };

const when = (d: string) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

// The conversation between one tutor and the admins, seen from either side.
// shortcut: new messages show when the page is opened or refreshed; add live updates if people chat back and forth.
export function MessageThread({ messages, viewer, other, action, tutorId }: {
  messages: TutorMessage[]; // newest first
  viewer: "admin" | "tutor";
  other: string;
  action: (fd: FormData) => Promise<void>;
  tutorId?: string;
}) {
  return (
    <section id="messages" className={`${card} flex flex-col gap-5`}>
      <h2 className={h2}>Messages with {other}</h2>
      {!messages.length ? (
        <p className="text-[17px] text-muted">No messages yet.</p>
      ) : (
        <ol className="flex max-h-[460px] flex-col-reverse gap-3 overflow-y-auto rounded-2xl bg-paper p-3 sm:p-4" tabIndex={0} aria-label="Messages, newest at the bottom">
          {messages.map((m) => {
            const mine = m.from_admin === (viewer === "admin");
            return (
              <li key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-3 ${mine ? "self-end rounded-br-md bg-primary text-white" : "self-start rounded-bl-md bg-lavender"}`}>
                <p className="whitespace-pre-wrap text-[17px] leading-[1.4] [overflow-wrap:anywhere]">{m.body}</p>
                <p className={`mt-1 text-[15px] ${mine ? "text-on-night" : "text-muted"}`}>{mine ? "You" : other}, {when(m.created_at)}</p>
              </li>
            );
          })}
        </ol>
      )}
      <form action={action} className="flex flex-col gap-3">
        {tutorId && <input type="hidden" name="tutor_id" value={tutorId} />}
        <label className={label}>Your message
          <textarea name="body" required maxLength={1000} rows={3} className={`${input} h-auto py-3`} />
        </label>
        <SubmitButton className={`${btn} sm:self-start`} busy="Sending…">Send message</SubmitButton>
      </form>
    </section>
  );
}
