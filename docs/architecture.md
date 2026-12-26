# Architecture Notes

## Ownership

- Place methods/classes in the existing file that owns their responsibility. Do not add abstractions merely to move small code.
- Keep shared game guess evaluation and red/green feedback in `games/guessFeedback.ts`; game controllers should use its ordered/unordered matching modes.
- Keep shared end-of-game/statistics infrastructure in `games/gameStats.ts`. Controllers compose a `GameStats` implementation; use `DefaultGameStats` until a game implements scoring, and inject a game-specific implementation for scoring games.
- Keep the shared end-game page as the `EndGameView` class in `games/endGameView.ts`. Its constructor receives the final stats and renders the page immediately. Each game creates it at completion (or uses a game-specific reimplementation) and replaces active game content with the end-game element.
- Keep a game in `games/<game>/` with its view/controller/hint responsibilities (where applicable). Shared game infrastructure remains directly under `games/`.
- Name a game directory with 1-3 lowercase kebab-case words, matching the game's package-level folder convention (for example, `games/note-sequence/`). Game files use lower camel-case names describing their responsibility, for example `noteSequenceView.ts`, `noteSequenceController.ts`, and `noteSequenceHints.ts`.
- Keep settings defaults and features in feature files under `settings/`; `settings/app-settings.ts` composes them. Keep the backend-neutral `SettingsStorage` in `model/settings-storage.ts` and implementations such as `LocalStorageSettingsStorage` in `model/`.
- Keep each audio visualization in its own 1-3 word kebab-case directory under `audio-visualization/`. Shared visualization interfaces/helpers stay directly under `audio-visualization/`.
- Route musical-keyboard input through `musical-keyboard-input/keyboard-input.ts`; future sources implement that interface in their own directories.
- Keep shared interfaces/helpers at the owning shared layer rather than duplicating implementations. Create a file under `todo-improve-architecture/` only when no existing file owns the responsibility and the implementation is not naturally part of an existing module.
- Create a file under `todo-improve-architecture/` only when no existing file owns the responsibility and it is not naturally part of an existing module. Names are 1-3 lowercase kebab-case words.
- Name other proposed feature files with 1-3 lowercase kebab-case words describing the feature.

## Localization

- Keep translations in `localization/en/` and `localization/cs/`, including both user-facing strings and parity of English keys/Czech entries.
- Add every new or changed user-facing string to both language files.
- Store locale in `AppSettings`, expose switching through the top-right language button, and initialize localization with `installLocalization()` before UI creation.
- Mark AI-generated language options with `(AI)` in `settings/language-settings.ts` (currently CZ); do not suffix human translations.
- DOM text and accessible labels may localize automatically; call `localize()` for browser messages and text outside the DOM. Keep `document.lang` synchronized.

## Composition

Group related element construction/configuration/assembly in named `create...` methods or small typed view objects. For example, build a toolbar with one method rather than initializing and combining related controls in a large composing function. Keep large view/controller entry points focused on composition and extract related construction/configuration/assembly.
In `views/appView.ts`, initialize UI elements in focused `create...` methods that return an element or typed view object; keep `createAppView` focused on composing methods such as `createAudioWavePanel`, `createPlayedKeysPanel`, and `createKeyboardControls`.

## Testing

- Use focused, independent tests for observable behavior.
- Update/add tests for methods that start, stop, restart, schedule, seek, buffer, or expose playback state.
- Explain non-obvious test harness/setup at the top of the test file.
- Cover success, failure, and repeated-restart cases where relevant.

## Comments

- Add JSDoc to public exported methods and methods that are entry points such as `main`, call more than two project-defined methods, or exceed 40 lines.
- State purpose, parameters, and return value briefly; do not document obvious code.
