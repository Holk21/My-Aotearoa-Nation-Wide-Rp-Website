// Redirects to a staff member's current Discord picture. Deploy with "Verify JWT" OFF.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

Deno.serve(async (req) => {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^\d{17,20}$/.test(id)) return new Response("Bad id", { status: 400 });

  // Only look up IDs that are on the staff roster, so others can't use your bot.
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data } = await sb.from("docs").select("data").eq("path", "config/site").maybeSingle();
  const roster = String(JSON.parse(data?.data?.json ?? "{}").staff ?? "");
  const listed = roster.split("\n").some((l) => l.split("|")[3]?.trim() === id);
  if (!listed) return new Response("Not staff", { status: 404 });

  const r = await fetch(`https://discord.com/api/v10/users/${id}`, {
    headers: { Authorization: `Bot ${Deno.env.get("DISCORD_BOT_TOKEN")}` },
  });
  if (!r.ok) return new Response("Not found", { status: 404 });
  const u = await r.json();
  const url = u.avatar
    ? `https://cdn.discordapp.com/avatars/${id}/${u.avatar}.png?size=256`
    : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`;
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=3600" } });
});
