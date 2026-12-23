# GitHub Copilot Permissions & Auto-Approve

This document summarizes how terminal and tool permissions are configured for GitHub Copilot agent sessions in Visual Studio Code.

## 1. Configuration File Paths

Terminal auto-approve rules are **User settings** only (VS Code intentionally ignores `chat.tools.terminal.autoApprove` in workspace `.vscode/settings.json` for security):

- **Windows:** `%APPDATA%\Code\User\settings.json` (`C:\Users\<user>\AppData\Roaming\Code\User\settings.json`)
- **macOS:** `~/Library/Application Support/Code/User/settings.json`
- **Linux:** `~/.config/Code/User/settings.json`

You can also edit them through the VS Code Settings UI (`Ctrl+,`) by searching for `chat.tools.terminal.autoApprove`.

## 2. Terminal Auto-Approve Settings

- **`chat.tools.terminal.enableAutoApprove`** (`boolean`): Enables or disables the rule-based terminal auto-approval engine.
- **`chat.tools.terminal.autoApprove`** (`object`): Maps command strings or `/regex/` patterns to `true` (auto-approve without prompting) or `false` (always prompt for confirmation).
- **`chat.tools.global.autoApprove`** (`boolean`): Enables broader auto-approval across chat tools depending on the VS Code version.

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
- **Workspace `.vscode/settings.json`:** Can store project settings, but `chat.tools.terminal.autoApprove` must be placed in **User** `settings.json`.
