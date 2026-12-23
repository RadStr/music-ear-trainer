# Kiro Permissions & Trusted Commands

This document summarizes how shell, file, and web permissions are configured in Kiro (IDE 1.0+ and CLI).

## 1. Configuration File Paths

Kiro replaced the legacy `kiroAgent.trustedCommands` JSON setting with a declarative capability-based **`permissions.yaml`** file:

- **Global permissions:** `~/.kiro/settings/permissions.yaml` (on Windows: `C:\Users\<user>\.kiro\settings\permissions.yaml`)
- **Workspace permissions:** `~/.kiro/workspace-roots/<hash>/permissions.yaml` (on Windows: `C:\Users\<user>\.kiro\workspace-roots\<hash>\permissions.yaml`)
- **General CLI settings (non-permission):** `~/.kiro/settings/cli.json` (or via `kiro-cli settings`)

## 2. Rule Syntax (`permissions.yaml`)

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
- **Effects:**
  - `allow`: Proceeds without prompting.
  - `ask`: Pauses and prompts for confirmation.
  - `deny`: Blocks the action unconditionally.
- **Precedence:** Strict **deny-overrides** hierarchy (`deny > ask > allow`).
