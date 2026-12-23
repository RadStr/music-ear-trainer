# GitHub Copilot Permissions & Auto-Approve

This document summarizes how terminal and tool permissions are configured for GitHub Copilot agent sessions in Visual Studio Code—both through the VS Code UI and in `settings.json`.

## 1. Settings UI & Chat UI

- **VS Code Settings UI (`Ctrl+,`):** Search for:
  - `chat.tools.terminal.enableAutoApprove` — toggles rule-based terminal auto-approval on or off.
  - `chat.tools.terminal.autoApprove` — add/edit command patterns or `/regex/` rules (`true` to auto-approve, `false` to always prompt).
  - `chat.tools.terminal.ignoreDefaultAutoApproveRules` — experimental toggle to ignore VS Code's built-in default allow/deny rules while keeping your own custom rules.
  - `chat.tools.global.autoApprove` — skips ordinary tool and terminal confirmation prompts globally across workspaces.
- **Inline Chat Prompt ("Always"):** Clicking **Always** on a terminal confirmation prompt in the Copilot chat UI saves that approval directly into your User `settings.json` under `chat.tools.terminal.autoApprove`.
- **Command Palette (`Ctrl+Shift+P`):** Run **`Chat: Manage Tool Approval`** to review, edit, or clear saved auto-approve rules.

## 2. Configuration File Paths

Terminal auto-approve rules are **User settings** only (VS Code ignores `chat.tools.terminal.autoApprove` in workspace `.vscode/settings.json` for security):

- **Windows:** `%APPDATA%\Code\User\settings.json` (`C:\Users\<user>\AppData\Roaming\Code\User\settings.json`)
- **macOS:** `~/Library/Application Support/Code/User/settings.json`
- **Linux:** `~/.config/Code/User/settings.json`

## 3. Example User `settings.json`

```json
{
  "chat.tools.terminal.enableAutoApprove": true,
  "chat.tools.terminal.autoApprove": {
    "git status": true,
    "git diff": true,
    "^npm test\\b": true,
    "/^python\\s+(-B\\s+)?usage-pricing\\//": true,
    "rm": false,
    "del": false,
    "/^Remove-Item\\b/i": false
  }
}
```

- **Regex patterns:** Wrap patterns in `/` characters (for example, `"/^git log(\\s+.*)?$/i": true`).
