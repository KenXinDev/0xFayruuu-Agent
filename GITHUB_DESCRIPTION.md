# GitHub Repository Description

## Short Description (350 chars max)
Agentic coding assistant VS Code extension with 9router/OpenAI-compatible API support. Features autonomous tool execution, MCP protocol, browser debugging via CDP, skill system with antislop rules, workspace-aware context, and interactive theme toggle.

## Detailed README Content

# 0xFayruuu Agent

**Agentic coding chat for VS Code** that connects to [9router](https://github.com/snomiao/9router) or any OpenAI-compatible endpoint.

## Features

### 🤖 Autonomous Agent Loop
- Multi-step tool execution (up to 25 steps per request)
- Automatic file reading, editing, and command execution
- Checkpoint system with rollback support
- Approval workflows for file edits and terminal commands

### 🛠️ Rich Tool Integration
- **File Operations**: read, write, replace, search (grep/glob), outline view
- **Command Execution**: foreground/background shell commands with status monitoring
- **Browser Automation**: CDP (Chrome DevTools Protocol) debugging, DOM inspection, JS evaluation
- **Verification**: Post-edit verification via `verify_change` tool

### 🧠 Skill System
Built-in skills auto-loaded from extension:
- **antislop** (54.89 KB): YAGNI principles, lazy coding patterns, ponytail comments
- **antislop-code** (10.32 KB): Code quality enforcement, minimal abstractions
- **agent-workflow**: Plan → Execute → Verify → Report pattern
- **workspace-rules**: Discover and obey `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`
- **safe-edit**: Surgical edits, preserve user changes, targeted replacements
- **verify-after-edit**: Auto-run lint/test scripts after modifications
- **task-tracking**: Multi-step decomposition and progress reporting

Project-specific skills auto-discovered from:
- `.agents/skills/*/SKILL.md`
- `.agent/skills/*/SKILL.md`
- `skills/*/SKILL.md`

### 🔌 MCP Protocol Support
Configure stdio-based [Model Context Protocol](https://modelcontextprotocol.io/) servers via `routerAgent.mcpServers` setting.

### 🎨 Themes
Toggle between VS Code default and Aurora theme (subtle accent color mixing) via theme button in chat header.

## Installation

### From VSIX (Recommended)
1. Download `router-agent-0.3.0.vsix` from [Releases](../../releases)
2. VS Code → Extensions → `...` → Install from VSIX...
3. Select the downloaded `.vsix` file

### From Source
```bash
git clone https://github.com/yourusername/router-agent.git
cd router-agent
npm install
npx @vscode/vsce package
code --install-extension router-agent-0.3.0.vsix
```

## Setup

1. **Start 9router** (or any OpenAI-compatible endpoint):
   ```bash
   # Example: 9router on localhost:20128
   npx 9router
   ```

2. **Configure Extension**:
   - Command Palette → `0xFayruuu Agent: Set API Key`
   - Settings → `Router Agent`:
     - `Base Url`: `http://localhost:20128/v1` (default)
     - `Model`: combo name, e.g., `cc/claude-sonnet-4`
     - `Max Steps`: 25 (default)
     - `Auto Approve Edits`: false (default, show diff approval)
     - `Auto Approve Commands`: false (default, show command approval)
     - `Auto Pilot`: false (default, requires manual approval)
     - `Extra System Prompt`: custom instructions (optional)
     - `Mcp Servers`: MCP stdio config (optional)

3. **Open Chat**:
   - Click the 0xFayruuu Agent icon in Activity Bar
   - Or Command Palette → `0xFayruuu Agent: Open Chat`

## Usage

### Basic Interaction
```
You: Create a REST API with Express and add error handling
Agent: [reads package.json, creates server.js, adds middleware, runs npm install, verifies syntax]
```

### With Context
- Select code in editor → Chat → Agent sees selection automatically
- Agent attaches active file context to messages

### Workspace Rules
Create `AGENTS.md` in project root:
```markdown
# Project Rules
- Use Zod for validation
- Prefer functional components
- Max line length: 100
```

Agent auto-discovers and follows these rules.

### Custom Skills
Create `skills/my-skill/SKILL.md`:
```markdown
---
name: my-skill
description: Custom project patterns
---
# My Skill
Always use `strictNullChecks` in tsconfig.json.
```

Agent loads this skill alongside built-in antislop rules.

## Configuration Examples

### MCP Servers
```json
{
  "routerAgent.mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/allowed"],
      "env": {}
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_..."
      }
    }
  }
}
```

### Autopilot Mode (Use with caution)
```json
{
  "routerAgent.autoPilot": true
}
```
Enables automatic approval of **all** file edits and terminal commands. Only use in trusted workspaces.

## Architecture

```
extension.js (52.84 KB)
├─ Agent loop: streaming, tool calls, checkpoints
├─ Skill loader: extension/skills + workspace skills
├─ Workspace rules: AGENTS.md, CLAUDE.md, etc.
├─ MCP client: stdio protocol
├─ Browser CDP: headless Chrome debugging
└─ Webview provider: chat UI

media/
├─ main.js (15.13 KB): UI logic, theme toggle, event handlers
└─ style.css (17.82 KB): VS Code theme variables + Aurora override

skills/
├─ antislop/ (54.89 KB): Core lazy coding principles
├─ antislop-code/ (10.32 KB): Code quality rules
├─ agent-workflow/, safe-edit/, verify-after-edit/
└─ workspace-rules/, task-tracking/
```

## Development

```bash
# Install dependencies
npm install

# Package extension
npx @vscode/vsce package

# Debug in Extension Development Host
F5 in VS Code
```

## Comparison to Other Agent Extensions

| Feature | router-agent | Cline | Roo-Cline | Windsurf | Cursor |
|---------|--------------|-------|-----------|----------|--------|
| Autonomous Loop | ✅ | ✅ | ✅ | ✅ | ✅ |
| OpenAI API Compatible | ✅ | ✅ | ✅ | ❌ | ❌ |
| 9router Support | ✅ | ❌ | ❌ | ❌ | ❌ |
| MCP Protocol | ✅ | ✅ | ✅ | ❌ | ❌ |
| Browser CDP Debugging | ✅ | ❌ | ❌ | ❌ | ❌ |
| Skill System | ✅ | ❌ | ❌ | ❌ | ❌ |
| Workspace Rules (`AGENTS.md`) | ✅ | ❌ | ❌ | ❌ | ❌ |
| Antislop Built-in | ✅ | ❌ | ❌ | ❌ | ❌ |
| Post-Edit Verification | ✅ | ❌ | ❌ | ❌ | ❌ |
| Theme Toggle | ✅ | ❌ | ❌ | ❌ | ❌ |
| Free & Open Source | ✅ | ✅ | ✅ | ❌ | ❌ |

## Credits

- Skill system inspired by [Antigravity](https://antigravity.dev/) workflow patterns
- Antislop rules from [antislop-ai](https://github.com/antislop-ai/antislop-ai) package
- MCP protocol by [Anthropic](https://modelcontextprotocol.io/)
- 9router by [snomiao](https://github.com/snomiao/9router)

## License

MIT

## Contributing

PRs welcome. Keep the lazy spirit: deletion over addition, stdlib over dependencies, boring over clever.

---

**Tags**: vscode-extension, ai-agent, coding-assistant, openai-api, 9router, mcp-protocol, autonomous-agent, antislop, chrome-devtools-protocol