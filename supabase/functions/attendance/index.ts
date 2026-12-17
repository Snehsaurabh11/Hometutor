// Supabase Edge Function entry. Deploy: supabase functions deploy attendance --no-verify-jwt
// (handler.ts checks the login token itself.) Secret: supabase secrets set ATTENDANCE_OTP_SECRET=<48+ random characters>
import { handle } from "./handler.ts";

Deno.serve((req) =>
  handle(req, {
    url: Deno.env.get("SUPABASE_URL") ?? "",
    serviceKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    secret: Deno.env.get("ATTENDANCE_OTP_SECRET") ?? "",
  }),
);
