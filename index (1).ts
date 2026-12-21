// Receives status pings from your FiveM server and saves them for the website.
// Protected by a secret key (turn OFF "Verify JWT" for this function).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.headers.get("x-api-key") !== Deno.env.get("STATUS_SECRET")) return new Response("unauthorised", { status: 401 });
  const b = await req.json();
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const data = {
    state: ["online", "restarting", "maintenance"].includes(b.state) ? b.state : "online",
    players: Number(b.players) || 0,
    max: Number(b.max) || 0,
    note: String(b.note ?? "").slice(0, 200),
    at: Date.now(),
  };
  const { error } = await sb.from("docs").upsert({ path: "config/live", data, updated_at: new Date().toISOString() });
  return new Response(error ? error.message : "ok", { status: error ? 500 : 200 });
});
