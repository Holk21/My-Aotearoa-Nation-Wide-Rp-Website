// Sends the appeal decision to Discord. Only logged-in STAFF can call it.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return out({ error: "login required" }, 401);
    const { data: st } = await sb.from("staff").select("user_id").eq("user_id", u.user.id).maybeSingle();
    if (!st) return out({ error: "staff only" }, 403);

    const body = await req.json();
    const id = String(body.discordId ?? "").replace(/\D/g, "");
    const message = String(body.message ?? "").slice(0, 1900);
    const H = { Authorization: `Bot ${Deno.env.get("DISCORD_BOT_TOKEN")}`, "Content-Type": "application/json" };
    const API = "https://discord.com/api/v10";

    let dm = false;
    if (id.length >= 15) {
      const c = await fetch(`${API}/users/@me/channels`, { method: "POST", headers: H, body: JSON.stringify({ recipient_id: id }) });
      if (c.ok) {
        const ch = await c.json();
        const m = await fetch(`${API}/channels/${ch.id}/messages`, { method: "POST", headers: H, body: JSON.stringify({ content: message }) });
        dm = m.ok;
      }
    }
    let posted = false;
    const log = Deno.env.get("DISCORD_RESULTS_CHANNEL_ID");
    if (log) {
      const m = await fetch(`${API}/channels/${log}/messages`, {
        method: "POST", headers: H,
        body: JSON.stringify({ content: (id ? `<@${id}> ` : "") + message, allowed_mentions: { users: id ? [id] : [] } }),
      });
      posted = m.ok;
    }
    return out({ dm, posted });
  } catch (e) {
    return out({ error: String(e) }, 500);
  }
});
