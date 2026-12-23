# Kiro Permissions & Trusted Commands

This document summarizes how shell, file, and web permissions are configured in Kiro (IDE 1.0+ and CLI)—through the IDE UI, CLI, and `permissions.yaml`.

## 1. IDE UI & Chat Controls

- **Autonomy Modes (Chat Input Bar):** Toggle modes such as *Accept file changes*, *Approve for me*, or *Autopilot* from the chat input bar to run routine actions automatically or use safety classifiers without stopping for manual approval.
- **Inline Prompt ("Always allow"):** Clicking **Always allow** on a tool or terminal prompt automatically generates a persistent rule in `permissions.yaml` when a valid rule can be derived.
- **Legacy UI (pre-1.0):** Earlier Kiro versions used a *Trusted Commands* UI (`kiroAgent.trustedCommands` in `settings.json`), which has been replaced by `permissions.yaml` in Kiro 1.0+.

## 2. CLI Controls

- Pass `--trust-all-tools` or run `/tools trust-all` in the Kiro CLI to bypass tool prompts for a session.
- General (non-permission) CLI settings are managed via `kiro-cli settings` or `~/.kiro/settings/cli.json`.

## 3. Configuration File Paths

- **Global permissions:** `~/.kiro/settings/permissions.yaml` (on Windows: `C:\Users\<user>\.kiro\settings\permissions.yaml`)
- **Workspace permissions:** `~/.kiro/workspace-roots/<hash>/permissions.yaml` (on Windows: `C:\Users\<user>\.kiro\workspace-roots\<hash>\permissions.yaml`)
- **General CLI settings:** `~/.kiro/settings/cli.json`

## 4. Rule Syntax (`permissions.yaml`)

```yaml
rules:
  - capability: shell
    effect: allow
    match:
      - "python usage-pricing/*"
      - "python -B usage-pricing/*"
      - "git *"
      - "npm *"
    exclude:
      - "npm publish*"
```

- **Capabilities:** `shell`, file access, web requests, etc.
- **Effects:** `allow` (proceed without prompting), `ask` (prompt for confirmation), `deny` (block unconditionally).
- **Precedence:** Strict **deny-overrides** hierarchy (`deny > ask > allow`).
