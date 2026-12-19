# @pdc/mcp-server — MCP Bridge PDC ↔ OpenCode

Jembatan agar OpenCode (MCP client) bisa mengambil antrian perintah dan
melaporkan progress ke webapp PDC. Dijalankan sebagai proses terminal
Windows, dikonfigurasi di settings OpenCode.

## Pasang sekali

```bash
npm install
npm run build
```

## Konfigurasi OpenCode

Tambahkan ke `opencode.json` OpenCode (format V2: `mcp.servers.<nama>`,
`command` sebagai array, env lewat substitution `{env:...}` — key dibuat di
webapp: Pengaturan -> Buat key baru, lalu set sebagai env User `PDC_API_KEY`):

```jsonc
{
  "mcp": {
    "servers": {
      "project-develop-center": {
        "type": "local",
        "command": ["node", "D:\\Project Developments\\GITHUB\\Project-Develop-Center\\mcp-server\\dist\\index.js"],
        "environment": {
          "PDC_API_URL": "https://project-develop-center.vercel.app",
          "PDC_API_KEY": "{env:PDC_API_KEY}"
        }
      }
    }
  }
}
```

Client MCP lain yang memakai format `mcpServers` / `command` + `args` + `env`
juga bisa memakai konfigurasi lama; OpenCode V2 memakai bentuk di atas.
Alternatif via CLI: `opencode mcp add project-develop-center --global --env PDC_API_KEY={env:PDC_API_KEY} --env PDC_API_URL={env:PDC_API_URL} -- node "D:\Project Developments\GITHUB\Project-Develop-Center\mcp-server\dist\index.js"`.

Jalankan manual (debug):

```bash
PDC_API_KEY=pdc_... npm start
# Dev lokal saja: PDC_API_URL=http://localhost:3000 PDC_API_KEY=pdc_... npm start
```

## Tools (8)

| Tool                         | Fungsi                                                              |
| ---------------------------- | ------------------------------------------------------------------- |
| `pdc_get_pending_commands` | Ambil perintah`pending` (filter opsional `project_id`)          |
| `pdc_report_progress`      | Lapor progress (`command_id`, `message`, `progress_percent?`) |
| `pdc_report_completion`    | Lapor selesai (`command_id`, `summary`, `git_branch?`)        |
| `pdc_report_error`         | Lapor gagal (`command_id`, `error_message`)                     |
| `pdc_get_projects` | Daftar proyek dipantau |
| `pdc_get_project_status` | Status AI proyek (`project_id`) |
| `pdc_get_task_history` | Riwayat tugas (`project_id`) |
| `pdc_get_github_context` | Branch, PR, issue terbuka (`project_id`) |

Setiap report menulis `command_queue` + `tasks` + `activity_log` via API PDC
(auth Bearer API key).
