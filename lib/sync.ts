import { db } from "./db";
import { tokenGitHub } from "./server-auth";

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  default_branch: string;
  pushed_at: string;
  private: boolean;
}

export async function syncProjects(userId: string): Promise<Record<string, unknown>[]> {
  const accessToken = await tokenGitHub(userId);
  if (!accessToken) throw new Error("Token GitHub tidak tersedia, login ulang");

  // Ambil SEMUA repo terafiliasi (owner + kolaborasi) semua halaman — batas
  // lama 10 repo (#254) membuat repo di luar 10 besar tak pernah ter-update.
  const repos: GitHubRepo[] = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/user/repos?per_page=100&sort=pushed&page=${page}`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const batch = (await res.json()) as GitHubRepo[];
    repos.push(...batch);
    if (batch.length < 100) break;
  }

  const sql = db();
  for (const r of repos) {
    await sql`
      INSERT INTO projects (id, user_id, repo_name, repo_full, repo_url, default_branch, is_private, updated_at)
      VALUES (${`gh-${r.id}`}, ${userId}, ${r.name}, ${r.full_name}, ${r.html_url}, ${r.default_branch}, ${r.private}, now())
      ON CONFLICT (user_id, repo_full) DO UPDATE SET
        repo_name = EXCLUDED.repo_name,
        repo_url = EXCLUDED.repo_url,
        default_branch = EXCLUDED.default_branch,
        is_private = EXCLUDED.is_private,
        is_active = true,
        updated_at = now()
    `;
  }

  // Rekonsiliasi (#254): proyek yang repo-nya sudah tidak ada di GitHub
  // (dihapus/diganti nama/akses dicabut) dinonaktifkan (soft) agar hilang
  // dari dashboard tanpa menghapus riwayat tugas/sesi; otomatis aktif lagi
  // bila repo muncul kembali. Penjaga: respons kosong tak menonaktifkan apa pun.
  if (repos.length > 0) {
    const names = repos.map((r) => r.full_name);
    await sql`UPDATE projects SET is_active = false WHERE user_id = ${userId} AND is_active = true AND NOT (repo_full = ANY(${names}))`;
  }

  return (await sql`SELECT * FROM projects WHERE user_id = ${userId} AND is_active = true ORDER BY updated_at DESC`) as Record<string, unknown>[];
}
