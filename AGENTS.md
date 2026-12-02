# Agent Instructions

## Project

- This is a small browser application for learning music by ear.
- The source is TypeScript and is bundled into `dist/index.html`.
- Keep changes small, clear, and focused on the request.

## Working Rules

- Follow the existing TypeScript and project conventions.
- Keep strict type safety; do not use `any` or unnecessary type casts.
- Prefer existing helpers and patterns before adding new abstractions.
- Keep UI behavior accessible and responsive.
- Do not change unrelated files or generated `dist` output unless the task requires it.
- Preserve existing behavior unless a behavior change is explicitly requested.
- Reflect important user-facing changes, setup changes, and workflow changes in the relevant README documentation.
- Do not send project data, source code, prompts, credentials, or command output over the network. Do not make network requests, install or download dependencies, use remote services, or publish/deploy changes unless the user explicitly authorizes it.
- Network-safety restrictions apply to network transfers; they do not by themselves prohibit explicitly requested local edits or required workflow writes such as prompt logging and staging. Do not silently skip these local steps because of general safety language. Respect explicit opt-outs (for example, "do not stage"); if it is unclear whether a user's restriction forbids a required local step, ask before proceeding.

## UI and Interaction

- Add a visible hover highlight to every button.
- Use an existing or consistent focus and hover style rather than introducing isolated styles.
- Close modal dialogs when the user clicks outside the dialog content.
- Every game that accepts guessed keys must show submitted correct keys in green and incorrect keys in red.
- Keep game-specific controls, status text, keyboard UI, and hints hidden until a game is started or selected.
- On the initial game-selection screen, do not show controls or information belonging to a previously active or completed game.

## Game Lifecycle

- Leaving a game page or changing away from the active game must end the game.
- Reset all previous-game state when leaving or restarting a game, including guesses, submitted state, failed guesses, hints, playback state, timers, and game-specific UI text.
- Do not leave stale strings or counters from the previous game visible after navigation or reset.
- A newly started game must begin with a clean state and only show controls appropriate to that game.

## Build, Run, and Test

- `npm run build` - build the browser bundle into `dist/index.html`.
- Run the app by opening `dist/index.html` in a browser after building. Selecting remote instruments may download audio samples.
- `npm run check` - run the TypeScript type checker.
- `npm test` - run the Node.js test suite.
- `npm run test:browser` - run browser tests; requires Playwright and its Chromium browser to already be installed.
- `npm run test:browser:install` downloads Chromium; do not run it without explicit user authorization.

Run the smallest relevant check before finishing. Run both `npm run check` and `npm run build` when a change affects application behavior or build output. Do not install dependencies or browsers just to run a command unless explicitly authorized.

## Architecture

- Keep translations in `localization/en/` and `localization/cs/`; add each user-facing string to both language files when introducing or changing UI text. The English keys and Czech entries are type-checked for parity.
- Store the selected locale in `AppSettings` and expose language changes through the top-right language button. Initialize localization with `installLocalization()` using the loaded locale before building the UI.
- Mark a language option with an `(AI)` suffix in the language chooser when its translations were AI-generated (currently `CZ (AI)`); do not use that suffix for human-created translations. Keep these labels in `settings/language-settings.ts`.
- DOM text and accessible labels are translated automatically; call `localize()` for browser messages and other text outside the DOM. Keep the document language in sync with the selected locale.
- Place each method or class in the existing file that owns the same responsibility.
- Keep the backend-neutral `SettingsStorage` interface in `model/settings-storage.ts` and storage implementations such as `LocalStorageSettingsStorage` in separate files under `model/`. Define persisted application settings and defaults in feature-specific files under `settings/`, with `settings/app-settings.ts` composing them.
- Keep shared game guess evaluation and red/green feedback in `games/guessFeedback.ts`; game controllers should reuse it with the appropriate ordered or unordered matching mode.
- In `views/appView.ts`, initialize UI elements inside focused `create...` methods that return the element or a small typed view object. Keep `createAppView` focused on composing those methods, following patterns such as `createAudioWavePanel`, `createPlayedKeysPanel`, and `createKeyboardControls`; avoid initializing UI elements inline there.
- Create a new file under `todo-improve-architecture/` only when no existing file clearly owns the responsibility and the implementation is not a natural part of an existing module.
- Name the file with 1-3 lowercase kebab-case words that describe the feature.

## Visualization directories

- Keep each audio visualization implementation in its own 1-3 word kebab-case directory under `audio-visualization/`, for example `audio-visualization/audio-wave/` and `audio-visualization/played-keys/`.
- Keep shared visualization interfaces and helpers directly under `audio-visualization/`; do not combine separate visualization implementations into one directory or file.

## Keyboard input

- Keep the shared musical-keyboard-input interface and its callback/target types in `musical-keyboard-input/keyboard-input.ts`.
- Keep each input source implementation in its own directory under `musical-keyboard-input/`, such as `musical-keyboard-input/computer-keyboard/` and `musical-keyboard-input/mouse/`. Keep source-specific key mappings in that source's directory.
- Route input through the shared interface instead of adding source-specific event listeners to the keyboard renderer. Add future sources, such as MIDI, as separate implementations of that interface.

## Testing

- Write focused, independent tests—one test per behavior or feature—rather than combining unrelated assertions into a single large test. Explain the testing methodology at the top of each test file when it uses a non-obvious harness or setup.
- Create or update a test when changing a method that starts, stops, restarts, schedules, seeks, buffers, or exposes state for audio playback.
- Cover observable behavior, including success, failure, and repeated-restart cases where relevant.

## Comments

- Add a JSDoc comment (`/** */`) to public exported methods and to methods that call more than two project-defined methods, are entry points such as `main`, or contain more than 40 lines.
- Describe the purpose, parameters, and return value in one or two sentences. Do not document obvious code.

## Git

- Treat the directory containing this `AGENTS.md` and the app's `package.json` as the app and repository root, regardless of Git metadata in parent directories.
- Run Git commands from the app root. Before staging or committing, verify that `git rev-parse --show-toplevel` resolves to the app root.
- Check for a `.git` entry in the app root itself. If it is absent, run `git init` from the app root even when a parent directory is already a Git repository, then verify the repository root.
- Never initialize, stage, or commit from a parent directory. Do not configure a remote.
- After making and validating requested changes, inspect the app-root worktree and run `git add .` from the app root to stage them. Skip staging only if the user explicitly says not to stage.
- Once the task is complete and changes are staged, use a confirmation dialog to ask whether to commit. Ask at the end of the task; do not wait for the user to click Keep/Undo in the Copilot UI, because this workflow cannot detect those decisions.
- Never commit without explicit user confirmation. Do not ask for a separate acceptance confirmation before staging.
- Include an editable commit-message field in the confirmation dialog, prefilled with a clear suggested message so the user can replace it with their own.
- Attribute AI-assisted commits in the suggested commit message: if changes were made using GitHub Copilot, add `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`; if changes were made using Google Antigravity (or another assistant without a verified co-author email), include it as additional info in the commit message (e.g., `Assisted-by: Google Antigravity`).
- If the user confirms, run `git commit` using the message currently in that field. If the user declines or cancels, leave the changes staged and do not commit.

## Recording prompts

- Unless the user opts out, record task requests and materially new task follow-ups verbatim in `prompts/prompt-DD-MM-YY.txt`, using the date each message was sent. The filename must contain only the date: never put a time in the filename and never create a separate timestamp-named prompt file. Put each timestamp (`DD-MM-YY:HH-MM-SS`), the assistant/model provider, and the token usage in its log entry (for example, `DD-MM-YY:HH-MM-SS [GitHub Copilot] [tokens: unavailable]` or `DD-MM-YY:HH-MM-SS [Google Antigravity] [tokens: <total> (input: <in>, cache_read: <cache>, output: <out>)]`); colons are not valid in Windows filenames. Append UTF-8 text with a blank line separator, creating the daily file if needed. If a timestamp-named prompt file is accidentally created, move its prompt into the appropriate daily log and remove the incorrectly named file.
- Record the token count that processing the corresponding prompt took in that uniform `[tokens: ...]` field regardless of model provider (`[tokens: <total> (input: <in>, cache_read: <cache>, output: <out>)]` when detailed counts are exposed, `[tokens: <total>]` when only a total is exposed, or `[tokens: unavailable]` when the provider/harness does not expose token usage). For Google Antigravity, compute totals by summing `input_tokens`, `cache_read_tokens`, and `output_tokens` across all `PLANNER_RESPONSE` steps for that prompt in the conversation's `transcript.jsonl`. Because an in-progress turn's final response tokens are only written after the turn finishes, record `[tokens: pending]` when logging during the active turn and backfill the exact count once the turn completes (for example, in a follow-up step before re-staging or on the next prompt in the same conversation).
- Do not record conversational-only clarifications, discussion, or acknowledgements that do not themselves request or advance task work. If a later actionable prompt clearly refers to an earlier clarification (for example, “Ok, do it”), record that relevant clarification verbatim with its original timestamp along with the actionable follow-up. Do not include unrelated conversational messages.
- Before appending, check all `prompts/prompt-*.txt` logs, not just that day's log, for the same request. If a prompt was resent due to a retry or service issue without materially changing the request, record it only once across all dates and keep the earliest timestamp; do not treat the resend as a new prompt.
- If duplicate entries are already present across the logs, remove the later copies and retain the earliest entry.
- Record a materially new task follow-up as a separate prompt, even if it concerns the same topic.
- Never record credentials, private keys, tokens, or unrelated sensitive information. Sensitive information includes filepaths. If there is filepath write it only relative to the root.
- Record eligible task prompts before finishing the task and verify that the exact prompt text and timestamp appear in the intended daily log. For deferred clarifications, record them when a later actionable prompt refers to them. If recording fails, correct it and verify again; do not claim it was recorded otherwise.
- Do not block implementation with prompt recording unless the user explicitly requests it.
