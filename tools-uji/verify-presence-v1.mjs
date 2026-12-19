import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let gagal = 0;
function cek(nama, ok, detail = "") {
  console.log(`${ok ? "OK  " : "GAGAL"} ${nama}${detail ? ` — ${detail}` : ""}`);
  if (!ok) gagal += 1;
}

cek("plugins/pdc-presence.js", existsSync(join(root, "plugins/pdc-presence.js")));
const src = readFileSync(join(root, "plugins/pdc-presence.js"), "utf8");
cek("satu default export dual {id,setup,server}", src.includes("export default") && src.includes('id: "pdc-presence"') && src.includes("async setup(ctx)") && src.includes("async server(ctx)"));
cek("tanpa named export lama", !src.includes("export const PdcPresence"));
cek("V2 ctx.event.subscribe", src.includes("ctx.event.subscribe"));
cek("V2 ctx.location", src.includes("ctx.location"));
cek("V2 ctx.tool.hook execute.after", src.includes('ctx.tool.hook("execute.after"'));
cek("adapter directory V1/V2", src.includes("ctx?.directory") || src.includes("input?.directory"));
cek("hook event", src.includes("event: async"));
cek("hook tool.execute.after", src.includes('"tool.execute.after"'));
cek("deteksi tool tulis", src.includes("edit|write|patch|apply"));
cek("rekonsiliasi client.session.list", src.includes("client.session.list"));
cek("denyut 60 dtk tetap", src.includes("DENYUT_MS = 60000") || src.includes("60000"));
cek("tanpa kirim isi file", !src.includes("readFile") || src.includes("isi file tak pernah"));
cek("versi 2026.12.19.2", src.includes('VERSI_PLUGIN = "2026.12.19.2"'));
cek("filter lokasi (#250)", src.includes("milikKita") && src.includes("lokasi-lewat") && src.includes("ambilSesi"));
cek("prune denyut hening (#250)", src.includes("PRUNE_DENYUT_MS") && src.includes("denyut-lewat") && src.includes('"hening"'));
cek("prune 5 mnt (#256)", src.includes("PRUNE_DENYUT_MS = 5 * 60 * 1000"));
cek("tombstone anti-rekonsiliasi (#256)", src.includes("pruneLewat.has(id)") && src.includes("pruneLewat.set(id, Date.now())"));
cek("guard kesegaran rekonsiliasi (#256)", src.includes("updMs") && src.includes("it?.time?.updated"));
cek("cleanup tutup sesi (#250)", src.includes("tutupSesi") && src.includes('status: "selesai"'));
cek("denyut lapor transisi", src.includes("denyutOk") && src.includes("denyut gagal (mulai)") && src.includes("denyut pulih"));
cek("resolve via fs + worktree", src.includes(".git") && src.includes("gitdir:"));
cek("spawn git dihapus dari repoFull", !src.match(/repoFull[\s\S]{0,2000}execFileSync/));
cek("throttle warn repo", src.includes("TENANG_WARN_MS") && src.includes("warnRepoTerakhir"));
cek("log via client.app.log", src.includes("client.app.log") && src.includes("pdc-presence"));
cek(
  "stdout hanya 1 fallback",
  (src.match(/console\.log\(/g) || []).length === 1 && src.includes("hanya fallback bila client tak ada")
);
cek("throttle warn 10 mnt", src.includes("TENANG_WARN_MS") && src.includes("warnRepoTerakhir"));
cek("log JSONL selalu-on (#219)", src.includes("pdc-presence-") && src.includes(".log") && src.includes("TANPA secret"));
cek("log tanpa secret/isi (#219)", src.includes("TANPA secret") && src.includes("TANPA isi pesan"));
cek("fallback sid tool (#219)", src.includes("sidMentah") && src.includes("terakhir && dikenal.has(terakhir)"));
cek("catat lifecycle (#219)", src.includes('catat("idle"') && src.includes('catat("tutup"') && src.includes('catat("daftar"'));
cek("cuplik body error (#221)", src.includes("cuplik") && src.includes("slice(0, 200)") && src.includes("File saja"));
cek("deep-scan cap 9 (#223)", src.includes("dalam > 9") && src.includes("Cap 9"));
cek("info.id validasi pola (#223)", src.includes("POLA_SESI.test(p.info.id)"));
cek("tool pakai infoSesi (#223)", src.includes("infoSesi(t).id") && src.includes("sidMentah"));
cek("tanpa-id forensik (#223)", src.includes('catat("tanpa-id"') && src.includes("tanpaIdTerakhir"));
cek("rekonsiliasi normalisasi (#223)", src.includes("normDir") && src.includes('catat("rekonsiliasi-lewat"'));
cek("denyut tak sunyi (#223)", src.includes('catat("denyut-kosong"'));
cek("self-heal kerja (#223)", src.includes('catat("kerja-tanpa-daftar"') && src.includes('lewat: "kerja-tanpa-daftar"'));
cek("orphan flag (#223)", readFileSync(join(root, "app/api/sessions/route.ts"), "utf8").includes("orphan: projectId === null"));

const st = readFileSync(join(root, "app/api/status/route.ts"), "utf8");
cek("status samakan versi", st.includes('VERSI_PLUGIN_TERKINI = "2026.12.19.2"'));

const norm = (s) => s.replace(/\r\n/g, "\n");
for (const salinan of [
  ".opencode/plugins/pdc-presence.js",
  "../Webapp Keuangan(Ga Tuntas)/.opencode/plugins/pdc-presence.js",
  "../kedai-seruni/.opencode/plugins/pdc-presence.js",
]) {
  const p = join(root, salinan);
  cek(
    `salinan ${salinan.split("/")[1] ?? salinan} identik`,
    existsSync(p) && norm(readFileSync(p, "utf8")) === norm(src)
  );
}

if (gagal > 0) {
  console.log(`\nPRESENCE-V1: ${gagal} gagal`);
  process.exit(1);
}
console.log("\nPRESENCE-V1: ALL-OK");










