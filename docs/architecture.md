# Architecture Notes

## Ownership

- Place methods/classes in the existing file that owns their responsibility. Do not add abstractions merely to move small code.
- Keep shared game guess evaluation and red/green feedback in `games/guessFeedback.ts`; game controllers should use its ordered/unordered matching modes.
- Keep a game in `games/<game>/` with its view/controller/hint responsibilities (where applicable). Shared game infrastructure remains directly under `games/`.
- Name a game directory with 1-3 lowercase kebab-case words, matching the game's package-level folder convention (for example, `games/note-sequence/`). Game files use lower camel-case names describing their responsibility, for example `noteSequenceView.ts`, `noteSequenceController.ts`, and `noteSequenceHints.ts`.
- Keep settings defaults and features in feature files under `settings/`; `settings/app-settings.ts` composes them. Keep `SettingsStorage` in `model/settings-storage.ts` and implementations in `model/`.
- Keep each audio visualization in its own 1-3 word kebab-case directory under `audio-visualization/`. Shared visualization interfaces/helpers stay directly under `audio-visualization/`.
- Route musical-keyboard input through `musical-keyboard-input/keyboard-input.ts`; future sources implement that interface in their own directories.
- Create a file under `todo-improve-architecture/` only when no existing file owns the responsibility and it is not naturally part of an existing module. Names are 1-3 lowercase kebab-case words.

## Localization

- Keep translations in `localization/en/` and `localization/cs/`, including both user-facing strings and parity of English keys/Czech entries.
- Store locale in `AppSettings`, expose switching through the top-right language button, and initialize localization with `installLocalization()` before UI creation.
- Mark AI-generated language options with `(AI)` in `settings/language-settings.ts` (currently CZ); do not suffix human translations.
- DOM text and accessible labels may localize automatically; call `localize()` for browser messages and text outside the DOM. Keep `document.lang` synchronized.

## Composition

Group related element construction/configuration/assembly in named `create...` methods or small typed view objects. For example, build a toolbar with one method rather than initializing and combining related controls in a large composing function. Keep `views/appView.ts` entry points focused on composing returned elements/views.

## Testing

- Use focused, independent tests for observable behavior.
- Update/add tests for methods that start, stop, restart, schedule, seek, buffer, or expose playback state.
- Explain non-obvious test harness/setup at the top of the test file.
