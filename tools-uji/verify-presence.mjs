import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let gagal = 0;
function cek(nama, ok, detail = "") {
  console.log(`${ok ? "OK  " : "GAGAL"} ${nama}${detail ? ` — ${detail}` : ""}`);
  if (!ok) gagal += 1;
}

for (const f of ["app/api/sessions/route.ts", "plugins/pdc-presence.js", "plugins/README.md"]) {
  cek(f, existsSync(join(root, f)));
}

const schema = readFileSync(join(root, "db/schema.sql"), "utf8");
cek("tabel agent_sessions", schema.includes("CREATE TABLE IF NOT EXISTS agent_sessions"));

const api = readFileSync(join(root, "app/api/sessions/route.ts"), "utf8");
cek("POST upsert + PATCH tutup + GET riwayat",
  api.includes("ON CONFLICT (session_id)") && api.includes("ended_at") && api.includes("project_id"));
cek("PATCH idle = heartbeat (active + ended_at NULL)",
  api.includes("ended_at = NULL") && api.includes("status = 'active'"));

const dash = readFileSync(join(root, "app/api/dashboard/route.ts"), "utf8");
cek("flag sesiAktif 3 mnt", dash.includes("sesiAktif") && dash.includes("3 minutes"));

const card = readFileSync(join(root, "components/dashboard/ProjectCard.tsx"), "utf8");
cek("indikator AI aktif (kamus)", card.includes("kartu.aiAktif") && card.includes("animate-pulse"));

cek("backfill repo/project #99", api.includes("COALESCE") && api.includes("EXCLUDED.repo_full"));

const plug = readFileSync(join(root, "plugins/pdc-presence.js"), "utf8");
cek("format dual default {id,setup,server}", plug.includes("export default") && plug.includes('id: "pdc-presence"') && plug.includes("async setup(ctx)") && plug.includes("async server(ctx)"));
cek("adapter ctx V2", plug.includes("ctx.event.subscribe") && plug.includes("ctx.location") && plug.includes('ctx.tool.hook("execute.after"'));
cek("hook event + tool V1 tetap", plug.includes('"tool.execute.after"') && plug.includes("event: async ({ event })"));
cek("filter lokasi + prune (#250)", plug.includes("milikKita") && plug.includes("PRUNE_DENYUT_MS") && plug.includes("tutupSesi"));
cek("plugin session.created/idle/error", plug.includes("session.created") && plug.includes("session.idle") && plug.includes("session.error"));
cek("repo gagal bersuara + retry denyut #99", plug.includes("repo tak ter-resolve") && plug.includes("repo pulih saat denyut"));
cek("plugin denyut interval + deleted", plug.includes("setInterval") && plug.includes("60000") && plug.includes("session.deleted"));
cek("plugin tanpa key mentah", !plug.includes("pdc_") || plug.includes("process.env.PDC_API_KEY"));

const detail = readFileSync(join(root, "app/proyek/[id]/page.tsx"), "utf8");
cek("detail tab sesi", detail.includes('"sesi"') && detail.includes("/api/sessions"));

if (gagal > 0) {
  console.log(`\nPRESENCE-CEK: ${gagal} gagal`);
  process.exit(1);
}
console.log("\nPRESENCE-CEK: ALL-OK");
