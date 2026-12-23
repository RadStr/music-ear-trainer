# Google Antigravity Permissions & Allowlists

This document summarizes how terminal and tool permissions are configured in Google Antigravity, including UI settings, CLI modes, and policy rule files.

## 1. Permission Presets (GUI & CLI)

- **App UI:** `Settings > Permissions > Permission Preset` (or `Settings > Agent > Terminal Settings`, depending on version).
  - **Request Review (Default):** Runs commands inside an isolated terminal sandbox (restricted to workspace and temp directories, no network access) without prompting; commands outside the sandbox or requiring network access prompt for approval unless allowlisted.
  - **Auto:** Automatically evaluates commands outside the sandbox; safe, reversible commands run without prompting while risky/irreversible actions prompt.
  - **Turbo:** Disables isolation and auto-executes all non-denied commands.
- **CLI:** Pass `--sandbox`, use `/config`, or press `Shift + Tab` in the prompt box to cycle modes (`default` → `accept-edits` → `auto` → `plan`).

## 2. Rule & Configuration File Paths

- **Global policy rules (TOML):** `~/.gemini/policies/*.toml` (for example, `C:\Users\<user>\.gemini\policies\rules.toml` on Windows). All `.toml` files in this directory are discovered and combined.
- **Global app configuration (JSON):** `~/.gemini/config/config.json` (for example, `C:\Users\<user>\.gemini\config\config.json` on Windows).
- **Workspace instructions:** `AGENTS.md` / `GEMINI.md` / `.agents/rules/*.md` can instruct the agent on which read-only commands it may run without asking in chat, though host/app security gates still enforce the user's permission preset and policy rules.

## 3. Policy Rule Syntax (`rules.toml`)

```toml
[[rule]]
toolName = "run_shell_command"
commandPrefix = "python usage-pricing/"
decision = "allow"
priority = 100

[[rule]]
toolName = "run_shell_command"
commandPrefix = "git"
decision = "allow"
priority = 100

[[rule]]
toolName = "run_shell_command"
commandPrefix = "rm -rf"
decision = "deny"
priority = 200
```

- **Decisions:** `allow` (run without prompting), `ask` (force confirmation), `deny` (block immediately).
- **Precedence:** `deny > ask > allow`, evaluated by priority and restrictiveness.
- **Troubleshooting:** If custom Allow List rules are ignored, check whether **Strict Mode** is enabled under Security settings (Strict Mode overrides custom allowlists).
