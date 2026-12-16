// Sends the site owner an email when someone sends a new suggestion.
// Called by a Supabase Database Webhook on INSERT into public.suggestions.
// Needs two secrets (Edge Functions > Secrets): RESEND_API_KEY and HOOK_SECRET.
// Optional secrets: ALERT_TO (default ncbalayon@gmail.com), ALERT_FROM (default onboarding@resend.dev).
const LABEL: Record<string, string> = { "new case": "New case idea", "correction": "Mistake reported", "feature": "Feature request", "other": "New suggestion" };
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const secret = Deno.env.get("HOOK_SECRET");
  if (!secret || req.headers.get("x-hook-secret") !== secret) return new Response("Forbidden", { status: 403 });
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return new Response("RESEND_API_KEY is not set", { status: 500 });

  let payload: { type?: string; table?: string; record?: Record<string, unknown> } = {};
  try { payload = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
  if (payload.type !== "INSERT" || payload.table !== "suggestions" || !payload.record) return new Response("Ignored", { status: 200 });
  const r = payload.record;

  const html = `<h2 style="font-family:sans-serif">New suggestion on The Cosmic Jigsaw</h2>
<p style="font-family:sans-serif"><b>Type:</b> ${esc(LABEL[String(r.kind)] || r.kind)}<br><b>From:</b> ${esc(r.display_name)}${r.email ? " (" + esc(r.email) + ")" : ""}<br>
${r.case_name ? "<b>Case:</b> " + esc(r.case_name) + "<br>" : ""}<b>Title:</b> ${esc(r.title)}</p>
<p style="font-family:sans-serif;white-space:pre-wrap">${esc(r.body)}</p>
<p style="font-family:sans-serif"><a href="https://neilbalayon.github.io/cosmic-jigsaw/admin.html">Open the inbox</a></p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `Cosmic Jigsaw <${Deno.env.get("ALERT_FROM") || "onboarding@resend.dev"}>`,
      to: [Deno.env.get("ALERT_TO") || "ncbalayon@gmail.com"],
      subject: `${LABEL[String(r.kind)] || "New suggestion"}: ${String(r.title || "").slice(0, 80)}`,
      html,
    }),
  });
  const text = await res.text();
  return new Response(text, { status: res.ok ? 200 : 502, headers: { "Content-Type": "application/json" } });
});
