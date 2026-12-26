# Agent Instructions

## Scope

- Repository root: the directory containing this file and `package.json`.
- This is a small TypeScript browser app bundled into `dist/index.html`; keep changes small and focused.
- Read only the instructions relevant to the task. Load the linked detail files only when the task touches that area.
- Follow existing patterns and preserve behavior unless a change is explicitly requested. Do not modify unrelated files or generated `dist` output unless required.
- For code changes, use strict TypeScript, existing helpers, and accessible/responsive UI. Do not use `any` or unnecessary casts.

## Project-specific rules

- UI: visible button hover/focus styles, backdrop-close dialogs, green/red submitted-key feedback for key-guessing games, and game controls/status hidden until a game is active or selected.
- Game lifecycle: leaving/restarting/end state must stop playback and reset guesses, submissions, failures, hints, timers, and stale game text/UI.
- Localization: maintain `localization/en/` and `localization/cs/`; keep English/Czech keys in parity and localize DOM text, labels, browser messages, and document language.
- Architecture: put responsibility in existing owning files; keep games under `games/<game>/`, shared infrastructure in `games/`, and one visualization implementation per kebab-case directory under `audio-visualization/`.
- Initialization: extract related element construction/configuration/assembly into focused `create...` methods or typed view objects; keep large entry points focused on composition.
- Keyboard input: shared interface and types in `musical-keyboard-input/keyboard-input.ts`; source implementations and mappings remain in source-specific directories.
- Settings/storage and `todo-improve-architecture/` placement follow existing ownership patterns described in [architecture notes](docs/architecture.md).
- Comments: JSDoc public exported methods and methods that are entry points, over 40 lines, or call more than two project-defined methods; state purpose and parameters/return briefly.

## Validation

- `npm run check`
- `npm test`
- `npm run build` for application/build changes
- `npm run test:browser` for UI/browser changes if Playwright and Chromium are already installed
- Do not install dependencies or browsers unless explicitly authorized.
- Run the smallest relevant checks, then broader suites when needed. Read-only commands and console-only programs may run without permission.

## Specialized instructions

- [Architecture and file-placement rules](docs/architecture.md): required when adding/moving modules or resolving ownership.
- [Git and commit workflow](docs/git-workflow.md): required for repository operations.
- [Prompt recording and privacy](docs/prompt-recording.md): required whenever prompts or prompt logs are handled.
- [Usage and API-pricing procedure](docs/api-pricing.md): required when calculating or refreshing prompt usage/cost.
- [Prompt usage examples](prompt-usage.md): interpretive examples/reference.
- Provider parsers and skills: `usage-pricing/`, `.agents/skills/usage-pricing-*`.
- `README.md` should reflect important user-facing/setup/workflow changes.

## Completion gates

- Before finishing a repository-changing task, read and apply the linked Git and prompt-recording instructions; do not silently skip either gate.
- Record eligible prompts and reconcile usage/pending entries before staging prompt changes.
- Run relevant validation, inspect the app-root worktree, and stage repository changes unless the user said not to stage.
- Never commit without explicit confirmation. Before committing, ask whether to commit using an editable, prefilled commit-message field; do not treat earlier or unrelated commit requests as confirmation for a later change.
- Before executing a commit, verify that an AI-assisted commit includes the exact trailer `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`. Copy this exact value; do not manually type or recompose the address, and do not use `noreply-github.com`, aliases, or any other variant.
- After executing a commit, inspect `git show -s --format=%B HEAD` and verify the exact required trailer is present before reporting the commit as complete.
