# 0xFayruuu Agent (VS Code)

Agentic coding chat mirip Antigravity untuk VS Code. Terhubung ke endpoint OpenAI-compatible 9router, tanpa login.

## Fitur ✨

### Core
- **Agent loop multi-step** dengan tool calling otomatis (hingga 25 langkah/request).
- **Streaming real-time** — respons muncul live, bukan tunggu selesai.
- **Persistensi chat** — history otomatis disimpan per workspace, reload tetap ada.
- **Checkpoint & rollback** — semua file edit tersimpan, bisa dikembalikan 1 klik.

### Tools Built-in
- `list_files` — list file di workspace (glob pattern).
- `read_file` — baca file (support range baris: `start_line`, `end_line`).
- `write_file` — tulis/overwrite file penuh (dengan diff preview).
- `replace_file_content` — edit parsial (cari exact text → ganti).
- `grep_search` — cari regex/text di banyak file, return `file:line: content`.
- `find_by_name` — cari file by name pattern (glob).
- `view_file_outline` — ekstrak functions/classes dari file (regex outline).
- `run_command` — jalankan shell command (support `background=true` untuk dev server).
- `command_status` — cek output background command, kirim stdin, atau kill.
- `browser_action` — fetch URL & ekstrak text, buka VS Code Simple Browser, atau screenshot (butuh Chrome/Edge headless).
- `debug_browser` — **NEW!** Debug web pages via Chrome DevTools Protocol:
  - `launch` — start headless Chrome dengan CDP
  - `navigate` — buka URL dalam debugging session
  - `console_logs` — ambil console output dari page
  - `dom_snapshot` — ekstrak DOM HTML (supports CSS selector)
  - `evaluate_js` — jalankan JavaScript di page context
  - `network_capture` — monitoring network requests/responses (HAR-style)
  - `screenshot` — capture screenshot via CDP
  - `close` — tutup debugging session

### MCP Support
Konfig `routerAgent.mcpServers` di `settings.json`:
```json
{
  "routerAgent.mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/allowed"],
      "env": {}
    }
  }
}
```
MCP tools otomatis muncul dengan prefix `mcp_<server>_<tool>`.

### Antislop Integration
Agent otomatis load antislop skills (core + code comment hygiene) dari `node_modules/antislop-ai`. Rules apply untuk UI/copywriting/code comments work. Install via:
```bash
npm install --save-dev antislop-ai
```

### Image Input
- Paste/attach gambar ke chat (base64 data URL dikirim ke model).
- Support multi-image per turn.

## Setup
1. Install 9router & pastikan jalan (`http://localhost:20128/v1` default).
2. Install dependencies (untuk browser debugging):
   ```bash
   npm install ws
   ```
3. Buka folder ini di VS Code → **F5** (Extension Development Host), atau install `.vsix`:
   ```bash
   npx @vscode/vsce package --allow-missing-repository --skip-license
   # lalu Extensions → ⋯ → Install from VSIX…
   ```
4. (Opsional) **Command Palette** → `0xFayruuu Agent: Set API Key`.
5. Buka ikon ✦ di Activity Bar, pilih model/combo, lalu mulai ngobrol.

**Browser Debugging Requirements:**
- Chrome atau Edge installed (untuk `debug_browser` tool)
- Tool akan otomatis launch headless Chrome dengan CDP endpoint

## Settings
- `routerAgent.baseUrl` — endpoint 9router (default `http://localhost:20128/v1`).
- `routerAgent.model` — nama model/combo (misal `cc/claude-sonnet-4`).
- `routerAgent.maxSteps` — batas tool-call loop (default 25).
- `routerAgent.autoApproveEdits` — skip diff modal, langsung apply (default false).
- `routerAgent.autoApproveCommands` — skip konfirmasi command (default false, **BAHAYA**).
- `routerAgent.autoPilot` — skip semua konfirmasi edit + command. Aktifkan tombol target di header. Hanya workspace tepercaya.
- `routerAgent.extraSystemPrompt — instruksi tambahan untuk agent.
- `routerAgent.mcpServers` — konfigurasi MCP stdio servers (object).
- `AGENTS.md` — aturan workspace otomatis dibaca agent.
- `skills/*/SKILL.md` — skill lokal otomatis dimuat ke system prompt.
- `verify_change` — verifikasi setelah perubahan memakai script project.

## Dibanding Antigravity
**Yang sudah ada:**
- ✅ Streaming SSE chunked response.
- ✅ Edit parsial (`replace_file_content`) + full rewrite (`write_file`).
- ✅ Search tools (`grep_search`, `find_by_name`, `view_file_outline`).
- ✅ Background command + interactive terminal (`run_command background=true`, `command_status`).
- ✅ History persistensi + checkpoint rollback.
- ✅ Browser automation (fetch URL, extract text, Simple Browser, screenshot).
- ✅ **Full browser debugging via Chrome DevTools Protocol** — console logs, DOM inspection, JS evaluation, network monitoring.
- ✅ MCP server support (stdio JSON-RPC).
- ✅ Image input (paste/attach, kirim sebagai `image_url` content part).
- ✅ Modern, polished UI dengan smooth animations & professional design.

**Ponytail (upgrade path):**
- `view_file_outline` pakai regex (upgrade: VS Code DocumentSymbolProvider atau tree-sitter jika perlu multi-language precision).
- MCP buffering multiline JSON (upgrade saat user kena issue dengan stream panjang).

## Build VSIX
```bash
npx @vscode/vsce package --allow-missing-repository --skip-license
```

## License
MIT / Public Domain — pakai sesuka hati.
