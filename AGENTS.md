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
- Read-only commands and programs that only read from and write to the console may be run without asking for permission.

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

Run the relevant tests (`npm test` and, when UI or browser behavior changes, `npm run test:browser` if Playwright/Chromium is already installed) as well as `npm run check` (and `npm run build` when a change affects application behavior or build output) before finishing. Do not install dependencies or browsers just to run a command unless explicitly authorized.

## Architecture

- Keep translations in `localization/en/` and `localization/cs/`; add each user-facing string to both language files when introducing or changing UI text. The English keys and Czech entries are type-checked for parity.
- Store the selected locale in `AppSettings` and expose language changes through the top-right language button. Initialize localization with `installLocalization()` using the loaded locale before building the UI.
- Mark a language option with an `(AI)` suffix in the language chooser when its translations were AI-generated (currently `CZ (AI)`); do not use that suffix for human-created translations. Keep these labels in `settings/language-settings.ts`.
- DOM text and accessible labels are translated automatically; call `localize()` for browser messages and other text outside the DOM. Keep the document language in sync with the selected locale.
- Place each method or class in the existing file that owns the same responsibility.
- Keep the backend-neutral `SettingsStorage` interface in `model/settings-storage.ts` and storage implementations such as `LocalStorageSettingsStorage` in separate files under `model/`. Define persisted application settings and defaults in feature-specific files under `settings/`, with `settings/app-settings.ts` composing them.
- Keep shared game guess evaluation and red/green feedback in `games/guessFeedback.ts`; game controllers should reuse it with the appropriate ordered or unordered matching mode.
- Keep each game in its own directory under `games/` (for example `games/note-sequence/`). A game directory contains that game's view, controller, and hint-handling file (for example `noteSequenceView.ts`, `noteSequenceController.ts`, and `noteSequenceHints.ts`); shared game infrastructure may remain directly under `games/`.
- Put related initializations into a focused method. For example, when several elements belong to the same toolbar or control group, create and assemble them together in a method instead of initializing and combining them separately in a large composing function:
  ```ts
  function createKeyboardToolbar(
    settingsButton: HTMLButtonElement,
    envelopeElement: HTMLElement,
  ): HTMLDivElement {
    const toolbar: HTMLDivElement = document.createElement("div");
    toolbar.className = "keyboard-toolbar";
    toolbar.append(settingsButton, envelopeElement);
    return toolbar;
  }
  ```
- Apply this rule throughout the codebase: keep large view/controller entry points focused on composition, and extract related element construction, configuration, and assembly into named `create...` methods or small typed view objects.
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

## API pricing estimates

Use the provider-specific Python parsers in `usage-pricing/` via their corresponding skills (`.agents/skills/usage-pricing-copilot/SKILL.md`, `.agents/skills/usage-pricing-antigravity/SKILL.md`, `.agents/skills/usage-pricing-kiro/SKILL.md`) instead of calculating token breakdowns and USD estimates manually:

- GitHub Copilot: `usage-pricing/github_copilot.py` (skill `usage-pricing-copilot`)
- Google Antigravity: `usage-pricing/google_antigravity.py` (skill `usage-pricing-antigravity`)
- Kiro: `usage-pricing/kiro.py` (skill `usage-pricing-kiro`)

Use the exact provider and model identifiers exposed by usage telemetry; do not infer a public model from an alias. Observed GitHub Copilot models: `gpt-6-luna` and `mai-code-2-flash`. For GPT-6 Luna, the official standard API list rates per million tokens are:

| Context tier per API call | Uncached input | Cached input | Cache write | Output |
| --- | ---: | ---: | ---: | ---: |
| Default, up to 272K input tokens | $0.10 | $0.01 | $0.125 (30-minute write) | $0.50 |
| Long context, over 272K input tokens | $0.20 | $0.02 | $0.25 (30-minute write) | $0.75 |

For MAI Code 2 Flash (`mai-code-2-flash`), GitHub Copilot's official model pricing (checked 2026-12-09 at [GitHub Copilot model pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing)) lists promotional rates available until May 17, 2027 (standard list rates afterward: $0.10 input, $0.01 cached input, $0.50 output):

| Pricing window | Uncached input | Cached input | Cache write | Output |
| --- | ---: | ---: | ---: | ---: |
| Promotional (through 2027-05-17) | $0.05 | $0.005 | — | $0.25 |

Sources checked 2026-12-02: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing), [GitHub Copilot model pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing), and [GitHub Copilot usage-based billing](https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing).

OpenAI also lists a 12-hour cache-write rate of $0.25 per million tokens for default context and $0.50 for long context. Use the cache duration shown by telemetry; if it is unavailable, state the 30-minute assumption or give a range. Select context tier per API call, not from an aggregate spanning several calls.

For Copilot `assistant_usage_events`, `input_tokens` includes uncached input, cached reads, and cache writes; `cache_read_tokens` and `cache_write_tokens` are subsets. Derive `uncached_input = input_tokens - cache_read_tokens - cache_write_tokens`. Total tokens for the turn are `input_tokens + output_tokens`; do not add cached subsets again. Aggregate every model API call associated with the user prompt's response, because repeated context in separate calls is billed/processed again.

### Kiro usage and credit estimates

Kiro does not bill by token; it bills by request in credits (metered to 0.01 credits; a simple prompt can cost less than 1 credit, spec tasks more). Because the per-request credit cost is complexity-driven and Kiro publishes no per-token base rate, a public API-equivalent per-token estimate for Kiro turns is recorded as unavailable rather than guessed. Instead:

- Record the credits for the turn from Kiro's local session telemetry, not from the chat UI's rounded readout. Kiro writes each turn's usage to the session transcript at `C:\Users\<user>\.kiro\sessions\<workspace-id>\<session-id>\messages.jsonl` (the current session id appears in the session context) as `usage_summary` payloads: `promptTurnSummaries[0].usage` is the exact credit amount, keyed by `turnId`/`executionId` from the matching `turn_start` payload; `status` shows success/cancelled. The file also carries cumulative `creditSplit` `session_metadata` entries (`main`, `delegated`, `auxiliary`). Because the summary is only written after the turn finishes, record `[credits: pending]` while the turn is active and backfill the exact value from `messages.jsonl` on the next prompt in the same conversation or before re-staging.
- Record the model selector value, e.g. `Auto`, in the log.
- Compute a plan-equivalent USD value at **$0.02 per credit** (the effective included-credit rate on every paid plan) and label it as a plan-equivalent, not an API-equivalent. Add-on credits cost $0.04 each; state which rate was assumed.
- If the telemetry file cannot be found or read, record `[tokens: unavailable]` and `[API estimate: unavailable; plan-equivalent pending credits]`, then backfill the credits and USD value once the user supplies the figure from the Kiro usage UI.

Official Kiro plan and credit rates (checked 2026-12-04): Free 50 credits/month; Pro $20 with 1,000 credits; Pro+ $40 with 2,000; Pro Max $100 with 5,000; Power $200 with 10,000. Every paid tier works out to $0.02 per included credit; add-on credits are $0.04 per credit. Team credit pooling costs $20 per seat per month and adds 500 credits per seat to the pool. Sources: [Kiro pricing](https://kiro.dev/pricing/), [Kiro Pro Max announcement](https://kiro.dev/blog/kiro-pro-max/), and [Kiro billing FAQ](https://kiro.dev/docs/billing/related-questions/).

Kiro model credit multipliers (checked 2026-12-04, [available models](https://kiro.dev/docs/models/available-models/)), applied to the request's credit cost: Auto 1.0x (router, counts as its own selection); GPT-5.6 Sol 4.4x, Terra 2.2x, Luna 0.6x for requests up to 272K tokens (double above); Claude Opus 5.5 2.0x; Opus 5 2.2x; Sonnet 5.5 1.3x; Haiku 5.5 0.06x up to 100K tokens and 0.3x above; Grok 4.7 2.7x up to 200K tokens and 5.4x above; Kimi K3 2.4x; Amazon Ergo 1.2x; open-weight models 0.05x–0.5x. When the model is `Auto`, the routed model is not exposed, so keep `model: Auto` in the log and mark the exact provider model unavailable.

### Google Antigravity usage and API estimates

Google Antigravity writes per-turn step telemetry to `C:\Users\<user>\.gemini\antigravity\brain\<conversation-id>\.system_generated\logs\transcript.jsonl`. Each `PLANNER_RESPONSE` entry for the turn records `model`, `input_tokens`, `cache_read_tokens`, and `output_tokens`. Unlike Copilot `assistant_usage_events`, `input_tokens` in Antigravity's `transcript.jsonl` is uncached input and does not include `cache_read_tokens`, and there is no `cache_write_tokens` field (Gemini 4 Hydrogen uses implicit caching only). Total tokens for the turn are `sum(input_tokens + cache_read_tokens + output_tokens)` across all `PLANNER_RESPONSE` steps for that prompt.

Observed Antigravity models: `gemini-4-hydrogen-medium` and `gemini-4-hydrogen-high`. Both map to **Gemini 4 Hydrogen** (`gemini-4-hydrogen`) with `-medium` / `-high` selecting the thinking level; the per-token API rates are identical across thinking levels, and thinking/reasoning tokens are billed as output tokens. Official Gemini Developer API list rates per million tokens (checked 2026-12-09 at [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [Gemini API caching](https://ai.google.dev/gemini-api/docs/caching)):

| Model | Uncached input (`input_tokens`) | Cached input (`cache_read_tokens`) | Output (`output_tokens`, incl. thinking) |
| --- | ---: | ---: | ---: |
| `gemini-4-hydrogen` (`-medium`, `-high`) | $1.50 | $0.075 (implicit caching) | $7.50 |

Formula:

```text
USD = sum(
  (input_tokens × 1.50
   + cache_read_tokens × 0.075
   + output_tokens × 7.50) / 1,000,000
)
```

Format Antigravity prompt log headers as: `DD-MM-YY:HH-MM-SS [Google Antigravity; model: <model>] [tokens: <total> (input: <uncached_input>, cache_read: <cache_read>, output: <output>)] [API estimate: $<USD> USD]`, with `<USD>` rounded to 2 decimal places (or to the first non-zero decimal digit when it would round to `$0.00`).

Calculate a public API-equivalent estimate by summing each call's token categories at its exact provider/model/tier rates, then round the resulting USD amount to 2 decimal places (standard half-up, e.g., `0.452` becomes `$0.45`); if the result would round to `$0.00`, keep going to the first non-zero decimal digit and round at that digit (e.g., `0.000045879` becomes `$0.00005`):

```text
USD = sum(
  (uncached_input × input_rate
   + cache_read × cached_input_rate
   + cache_write × cache_write_rate
   + output × output_rate) / 1,000,000
)
```

Rates and estimates are list-price comparisons, not proof of the user's actual invoice or Copilot plan charge. If the model or provider cannot be matched to an official price, or required token categories are unavailable, record the estimate as unavailable rather than guessing. For Copilot, 1 GitHub AI Credit equals $0.01 USD; actual account usage can still be affected by plan and feature discounts.

### Pricing research and refresh

- Pricing last researched on 2026-12-09 (Copilot `gpt-6-luna` since 2026-12-02 at repository commit count 63; Kiro researched 2026-12-04 at commit count 67; Google Antigravity `gemini-4-hydrogen-medium` and `gemini-4-hydrogen-high`, plus Copilot `mai-code-2-flash`, researched 2026-12-09 at commit count 76); next scheduled check is commit 90.
- Before calculating prompt costs, check `git rev-list --count HEAD`. Repeat research at each 30-commit threshold (30, 60, 90, ...); if a threshold has passed since the previous check, research at the next opportunity and set the next threshold to the next multiple of 30.
- Identify the exact provider, model ID, token categories, cache duration, and context tier from local usage telemetry. Do not send project data when researching.
- Use only the model provider's official API pricing and documentation, plus GitHub's official Copilot model-pricing documentation when estimating Copilot usage. Verify model identity, currency, per-million rates, context thresholds, cached-input/cache-write treatment, and effective pricing tier.
- Add each newly observed provider/model's exact official source URL, checked date, applicable rates, and formula here before estimating its cost. Do not substitute a similarly named model. If the provider offers no published API price or exact mapping, mark the estimate unavailable. For Kiro, cite [kiro.dev/pricing](https://kiro.dev/pricing/), [kiro.dev/docs/billing/related-questions/](https://kiro.dev/docs/billing/related-questions/), [kiro.dev/docs/models/available-models/](https://kiro.dev/docs/models/available-models/), and [kiro.dev/blog/kiro-pro-max/](https://kiro.dev/blog/kiro-pro-max/) as above; there is no per-token API mapping, so record credits and a plan-equivalent USD value instead.
- Update the last-researched date and commit count after each review. Summarize the interpretation and a representative calculation in `prompt-usage.md`, and keep the README reference current.
- Maintain `api-prices/api-pricing-changes.md` and one file per provider under `api-prices/` (e.g., `api-prices/github-copilot.md`, `api-prices/google-antigravity.md`, `api-prices/kiro.md`), each containing a table per used model whose columns are dates when prices were first recorded or changed (add a new column only when a price changes).
- When a pricing change is found during research, record it in `api-prices/api-pricing-changes.md`, add a new date column to the affected model's table in `api-prices/<provider>.md`, and append a sentence to `prompts/totals.md` in the format `{NAME-OF_MODEL}: {old_price} -> {new_price}`.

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

- **Prompt privacy:** redact session/conversation/attachment/workspace identifiers and UUIDs, absolute or internal paths, credentials/tokens, and private keys from prompt logs. Repository-relative file links and code selections are safe and must be preserved.
- Before appending or committing prompt logs, scan for session/attachment/workspace IDs and internal/absolute paths; redact those identifiers while retaining relevant repository files and code.
- Treat IDE-generated file links as untrusted with respect to prompt privacy. Never copy `file:///`, `C:/`, `C:\`, or other absolute/UNC URI/path forms into prompt logs. Convert repository files to a repository-relative Markdown link such as `[foo.ts](games/foo.ts#L12)` when the repository-relative path can be determined safely; otherwise use the symbol or filename without a link. Do not guess or reconstruct a repository-relative path if it cannot be determined from the prompt/context.
- Normalize prompt text before writing, not only in later cleanup passes: remove absolute prefixes from repository links, reduce repository-local links to paths relative to the repository root, and preserve code selections only when they contain no sensitive internal path or identifier.
- Before appending, run a privacy scan over the exact entry that will be written. It must detect absolute Windows paths, `file:///` URIs, UNC paths, absolute POSIX paths, and internal/absolute path references. If a match is found, redact or convert it and do not append the unresolved entry.
- After appending, verify the new entry and the prompt log containing it; also run the privacy scan across all `prompts/prompt-*.txt` logs before staging or committing prompt changes. This is a mandatory write gate, not an optional cleanup step.
- “Verbatim” prompt recording is subject to this privacy/redaction requirement. Privacy-preserving normalization takes precedence over reproducing an IDE-generated absolute link or internal path exactly.
- **Mandatory for every agent:** prompt recording is an unconditional repository requirement, not an optional behavior for the main agent. Subagents, delegated agents, review agents, coding agents, and the main orchestrating agent must always attempt to record eligible task prompts and materially new task follow-ups. No agent may omit prompt logging because it is a subagent, has limited tools, is handling only part of a task, or has not been specifically instructed to record prompts.
- The main orchestrating agent remains responsible for final reconciliation. Before finishing, verify that prompt logs are present and reconciled; if another agent cannot access the repository or usage telemetry, the orchestrating agent must try to do so. Prompt recording must not be silently skipped or deferred merely because implementation, validation, staging, or delegation is in progress.
- At the start of a task, identify eligible prompts and, before finishing, append them (or record that usage/model telemetry is unavailable). When a turn completes, backfill pending usage; if usage cannot be verified, use `pending` only while fixable and then `unavailable` when telemetry cannot be accessed or verified rather than guessing.
- For GitHub Copilot model discovery, check runtime/session metadata and local Copilot usage telemetry for the exact model ID; if exposed, use it even if it differs from models observed in earlier turns. Do not infer the current model from prior logs or a repository list, and use `unavailable` only after those accessible sources were checked.
- Unless the user opts out, record task requests and materially new task follow-ups in `prompts/prompt-DD-MM-YY.txt` with privacy-preserving normalization, using the date each message was sent. The filename must contain only the date: never put a time in the filename and never create a separate timestamp-named prompt file. Include the timestamp (`DD-MM-YY:HH-MM-SS`), provider, exact model ID, token breakdown, and API estimate (rounded to 2 decimal places, or to the first non-zero decimal digit if it would round to `$0.00`) in each entry, for example: `DD-MM-YY:HH-MM-SS [GitHub Copilot; model: gpt-6-luna] [tokens: <total> (input: <all_input>, cache_read: <subset>, cache_write: <subset>, output: <output>)] [API estimate: $<USD> USD]`. For Kiro, use the credit-based format instead: `DD-MM-YY:HH-MM-SS [Kiro; model: <selector, e.g. Auto>] [credits: <X.XX>] [API estimate: unavailable; plan-equivalent $<USD at $0.02/credit>]`, following the "Kiro usage and credit estimates" section. If model, usage, or cost is not exposed or cannot be verified, label that field unavailable; never guess. Colons are not valid in Windows filenames. Append UTF-8 text with a blank line separator, creating the daily file if needed. If a timestamp-named prompt file is accidentally created, move its prompt into the appropriate daily log and remove the incorrectly named file.
- For Copilot `assistant_usage_events`, calculate total tokens as `input_tokens + output_tokens`; cached read/write fields are already included in `input_tokens` and are breakdowns, not additional tokens. For other providers, verify the telemetry's field semantics before summing so cached or repeated categories are not double-counted. Use the provider/model-specific API estimate formula above. For Google Antigravity, compute totals by summing `input_tokens`, `cache_read_tokens`, and `output_tokens` across all `PLANNER_RESPONSE` steps for that prompt in `transcript.jsonl`, as those fields are defined there.
- Because an in-progress turn's final usage is only available after it finishes, record `[tokens: pending]` and `[API estimate: pending]` while active, then backfill exact verified values once the turn completes (for example, before re-staging or on the next prompt in the same conversation). Use `[tokens: <total> (input: <...>, cache_read: <...>, cache_write: <...>, output: <...>)]` when detailed counts are available, `[tokens: <total>]` for a total only, or `[tokens: unavailable]` only when no usage telemetry is exposed. Similarly, use `[API estimate: unavailable]` only when no official rate/mapping can be verified.
- Whenever a prompt runs, check all `prompts/prompt-*.txt` logs for any earlier `pending` entries (`[tokens: pending]`, `[credits: pending]`, `[API estimate: pending]`, or `plan-equivalent pending credits`) across **all** providers—not only the currently active provider or conversation—and backfill every fixable entry whose telemetry is available on disk using the corresponding provider's `usage-pricing/` script/skill, updating `prompts/totals.md` to match.
- Do not record conversational-only clarifications, discussion, or acknowledgements that do not themselves request or advance task work. If a later actionable prompt clearly refers to an earlier clarification (for example, “Ok, do it”), record that relevant clarification verbatim with its original timestamp along with the actionable follow-up. Do not include unrelated conversational messages.
- Before appending, check all `prompts/prompt-*.txt` logs, not just that day's log, for the same request. If a prompt was resent due to a retry or service issue without materially changing the request, record it only once across all dates and keep the earliest timestamp; do not treat the resend as a new prompt.
- If duplicate entries are already present across the logs, remove the later copies and retain the earliest entry.
- Record a materially new task follow-up as a separate prompt, even if it concerns the same topic.
- Never record credentials, private keys, tokens, or unrelated sensitive information. Sensitive information includes filepaths. If there is filepath write it only relative to the root.
- Record eligible task prompts before finishing the task and verify that the exact prompt text and timestamp appear in the intended daily log. For deferred clarifications, record them when a later actionable prompt refers to them. If recording fails, correct it and verify again; do not claim it was recorded otherwise.
- Whenever a new prompt or backfilled estimate is added to a `prompts/prompt-DD-MM-YY.txt` file, update `prompts/totals.md`: keep the overall `Model | API pricing | Provider` table at the top and the per-day tables below it in sync.
- Do not block implementation with prompt recording unless the user explicitly requests it.
