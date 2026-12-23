# Google Antigravity Permissions & Allowlists

This document summarizes how terminal, tool, and review permissions are configured in Google Antigravity—through the Settings UI, CLI, and policy rule files.

## 1. Settings UI

- **Terminal Command Auto Execution / Permission Preset:** `Settings > Permissions > Permission Preset` or `Settings > Agent > Terminal Command Auto Execution`:
  - **Request Review / Off (Default):** Runs commands inside an isolated terminal sandbox (workspace and temp directories only, no network access) without prompting; commands outside the sandbox or requiring network access prompt for approval unless allowlisted.
  - **Auto:** Evaluates commands outside the sandbox dynamically; safe, reversible commands run without prompting while risky or irreversible actions still prompt.
  - **Always Proceed / Turbo:** Executes commands automatically without prompting, constrained only by explicit deny rules.
- **Allow List & Deny List UI:** Managed under `Settings > Permissions` (or `/permissions` in the CLI). Any action matching a **Deny List** entry is blocked immediately, overriding `Always Proceed` / `Turbo`.
- **Secure Mode (Strict Mode):** Under `Agent Settings` / `Preferences > Agent Capabilities`. Enforces strict human-in-the-loop verification and overrides custom allowlists.
- **Artifact Review Policy:** Under `Settings > General` or `Agent > Artifact Review Policy` (`Request Review / Always Ask` vs `Always Proceed`) to control whether implementation plans and diffs pause for inline review.

## 2. CLI & Interactive Controls

- Pass `--sandbox`, run `/config` or `/permissions`, or press `Shift + Tab` in the prompt box to cycle modes (`default` → `accept-edits` → `auto` → `plan`).

## 3. Rule & Configuration File Paths

- **Global policy rules (TOML):** `~/.gemini/policies/*.toml` (on Windows: `C:\Users\<user>\.gemini\policies\rules.toml`). All `.toml` files in this directory are discovered and combined.
- **Global app configuration (JSON):** `~/.gemini/config/config.json` (on Windows: `C:\Users\<user>\.gemini\config\config.json`).
- **Workspace instructions:** `AGENTS.md` / `GEMINI.md` / `.agents/rules/*.md` can instruct the agent on which read-only commands it may run without asking in chat, though host/app security gates still enforce the user's permission preset and policy rules.

## 4. Policy Rule Syntax (`rules.toml`)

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
