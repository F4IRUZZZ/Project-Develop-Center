import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let gagal = 0;
function cek(nama, ok, detail = "") {
  console.log(`${ok ? "OK  " : "GAGAL"} ${nama}${detail ? ` — ${detail}` : ""}`);
  if (!ok) gagal += 1;
}

const sync = readFileSync(join(root, "lib/sync.ts"), "utf8");
cek("tanpa batas MAX_REPO/slice", !sync.includes("MAX_REPO") && !sync.includes(".slice(0,"));
cek("paginasi semua halaman", sync.includes("page=${page}") && sync.includes("batch.length < 100"));
cek("upsert semua repo", sync.includes("for (const r of repos)") && sync.includes("ON CONFLICT (user_id, repo_full)"));
cek("rekonsiliasi soft-deactivate (#254)", sync.includes("is_active = false") && sync.includes("repo_full = ANY(${names})"));
cek("penjaga respons kosong", sync.includes("if (repos.length > 0)"));
cek("hasil hanya yang aktif", sync.includes("is_active = true ORDER BY updated_at DESC"));

const route = readFileSync(join(root, "app/api/projects/route.ts"), "utf8");
cek("GET hanya aktif", route.includes("is_active = true"));
cek("POST memanggil syncProjects", route.includes("syncProjects(ctx.userId)"));
cek("route projects ada", existsSync(join(root, "app/api/projects/route.ts")));

if (gagal > 0) {
  console.log(`\nSYNC-CEK: ${gagal} gagal`);
  process.exit(1);
}
console.log("\nSYNC-CEK: ALL-OK");
