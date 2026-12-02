# Project Repeatable Workflows

Use these workflows when working in this repository. Keep each change small, type-safe, and focused.

## 1. Prepare and validate a code change

1. Locate the existing file that owns the responsibility.
2. Read nearby implementations and tests before editing.
3. Follow existing TypeScript conventions and reuse existing helpers.
4. Make only directly related changes.
5. Preserve existing behavior unless the behavior change is explicitly requested.
6. Do not edit generated `dist` output unless the requested change requires rebuilding it.
7. Keep strict types and avoid `any` or unnecessary casts.
8. Run the smallest relevant check:
   - `npm test` for Node.js behavior.
   - `npm run test:browser` for browser behavior when Playwright and Chromium are already installed.
9. If application behavior or build output changed, run both:
   - `npm run check`
   - `npm run build`
10. Open `dist/index.html` in a browser only when the built app needs manual verification.
11. Do not install dependencies or browsers unless explicitly authorized.
12. Do not run `npm run test:browser:install` unless the user explicitly authorizes it.

## 2. Add or change UI text

1. Add the English key under `localization/en/`.
2. Add the matching Czech entry under `localization/cs/`.
3. Verify English and Czech key parity.
4. Ensure `installLocalization()` receives the loaded locale before the UI is built.
5. Store the selected locale in `AppSettings`.
6. Keep language changes in the top-right language button.
7. Keep document language in sync with the selected locale.
8. DOM text and accessible labels are localized automatically.
9. Call `localize()` for browser messages and text outside the DOM.
10. If a language is AI-generated, mark it with `(AI)` in `settings/language-settings.ts`.
11. Do not add `(AI)` to human-created translations.

## 3. Change UI interaction or game lifecycle

1. Add a visible hover highlight consistent with existing button styles.
2. Keep modal content accessible and close the dialog when clicking outside it.
3. For key-guessing games, show submitted correct keys in green and incorrect keys in red.
4. Reuse shared guess evaluation and feedback in `games/guessFeedback.ts`.
5. Choose ordered or unordered matching in the game controller.
6. Hide game-specific controls, status text, keyboard UI, and hints until a game starts or is selected.
7. Do not show completed or previous-game information on the initial selection screen.
8. When leaving or changing away from a game, end the game.
9. Reset guesses, submitted state, failed guesses, hints, playback state, timers, and stale game text.
10. Start each new game with clean state and only game-appropriate controls.

## 4. Place code in the existing architecture

1. Keep responsibility-specific methods and classes in the file that already owns that responsibility.
2. Keep `SettingsStorage` backend-neutral in `model/settings-storage.ts`.
3. Keep storage implementations under `model/`.
4. Define feature settings and defaults in feature-specific files under `settings/`.
5. Compose persisted application settings in `settings/app-settings.ts`.
6. Initialize UI elements in focused `create...` methods in `views/appView.ts`.
7. Return an element or small typed view object from those methods.
8. Keep `createAppView` focused on composition.
9. Place each audio visualization in its own 1-3 word kebab-case directory under `audio-visualization/`.
10. Keep shared visualization interfaces and helpers directly under `audio-visualization/`.
11. Keep the shared musical keyboard interface and target/callback types in `musical-keyboard-input/keyboard-input.ts`.
12. Place each input implementation in its own directory under `musical-keyboard-input/`.
13. Keep source-specific key mappings in the source implementation directory.
14. Route keyboard input through the shared interface rather than renderer-specific listeners.
15. Create a new file under `todo-improve-architecture/` only if no existing file owns the responsibility and the implementation is not naturally part of an existing module.
16. Name each new architecture file with 1-3 lowercase kebab-case words.

## 5. Add or update tests

1. Write independent tests covering one behavior or feature per test.
2. Use the existing test patterns and harness.
3. Explain a non-obvious test harness or methodology at the top of the test file.
4. Cover success and failure behavior where applicable.
5. Add or update tests for methods that start, stop, restart, schedule, seek, buffer, or expose state for audio playback.
6. Cover repeated restart behavior and other relevant lifecycle edge cases.

## 6. Format comments and public APIs

1. Add JSDoc to public exported methods.
2. Add JSDoc to entry points such as `main`.
3. Add JSDoc to methods that call more than two project-defined methods.
4. Add JSDoc to methods longer than 40 lines.
5. State purpose, parameters, and return value in one or two sentences.
6. Do not document obvious code.

## 7. Refresh API pricing

1. Check `git rev-list --count HEAD`.
2. Refresh research at commit thresholds 30, 60, 90, and every 30 commits thereafter.
3. Refresh if the threshold passed since the last review.
4. Set the next threshold to the next 30-commit multiple.
5. Read exact provider, model ID, token categories, cache duration, and context tier from local usage telemetry.
6. Do not infer a public model from an alias.
7. Use only official provider API documentation and official GitHub Copilot pricing documentation.
8. Verify identity, currency, per-million rates, context threshold, cache treatment, and effective tier.
9. Record newly observed exact sources, checked date, rates, and formula.
10. Update the last-researched date and commit count.
11. Update [README.md](./README.md) and `prompt-usage.md` with the interpretation and representative calculation.
12. If an exact official mapping or required category is unavailable, mark estimates unavailable instead of guessing.

## 8. Calculate prompt API cost

1. Aggregate every API call associated with the response.
2. Select context tier per API call, not from a multi-call aggregate.
3. For Copilot usage:
   - `uncached_input = input_tokens - cache_read_tokens - cache_write_tokens`
   - `total_tokens = input_tokens + output_tokens`
   - Do not add cached read/write subsets a second time.
4. Calculate:

```text
USD = sum(
  (uncached_input * uncached_input_rate
   + cache_read * cached_input_rate
   + cache_write * cache_write_rate
   + output * output_rate) / 1,000,000
)
```

5. Use the cache duration exposed by telemetry. If it is unavailable, state that the 30-minute rate is assumed or provide a range.
6. Treat estimates as public API list-price comparisons, not proof of actual charges.
7. For Copilot, one AI Credit equals $0.01 USD, but account discounts may differ.

## 9. Prepare and commit a change

1. Verify the app root: `git rev-parse --show-toplevel`.
2. Verify an app-root `.git` entry exists.
3. If `.git` is absent, run `git init` in the app root.
4. Inspect the app-root worktree.
5. Stage the complete requested change with `git add .`.
6. Never stage or commit from a parent directory.
7. Never configure a remote as part of normal implementation.
8. Do not commit without explicit confirmation.
9. Pre-fill the confirmation with a clear commit message.
10. Include `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>` for GitHub Copilot-assisted commits.
11. If the user confirms, commit using the message in the confirmation field.
12. If the user declines or cancels, leave changes staged.

## 10. Record an actionable prompt

1. Append a log entry before finishing an eligible task.
2. Create or update `prompts/prompt-DD-MM-YY.txt`.
3. Use only the date in the filename and never use a timestamped filename.
4. Record the timestamp as `DD-MM-YY:HH-MM-SS`, followed by provider and exact model if verified.
5. Record token data and API estimate when available.
6. For an in-progress turn, use `pending`; then backfill exact values once usage is available.
7. Use `unavailable` for model, usage, or cost only when it cannot be verified.
8. Before appending, search all `prompts/prompt-*.txt` files for duplicate requests.
9. Keep the earliest entry for a resend with no material change.
10. Remove later duplicate entries if duplicates already exist.
11. Record materially new follow-ups as separate entries.
12. Do not record conversational-only clarifications or acknowledgements.
13. Record related clarification text when a later actionable follow-up refers to it.
14. Never record credentials, keys, tokens, or unrelated sensitive information.
