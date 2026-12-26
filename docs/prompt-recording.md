# Prompt Recording and Privacy

## Recording

- Every agent must attempt to record eligible task prompts and materially new task follow-ups unless the user opts out.
- Record only prompts that request or advance work; for an actionable follow-up referring to earlier clarification, include that relevant clarification with its original timestamp.
- Append to `prompts/prompt-DD-MM-YY.txt` using the message date; never put a time in the filename or create timestamp-named prompt files.
- Include timestamp, provider, exact model ID, token/credit usage, and API/plan estimate. Use `unavailable` rather than guessing when telemetry or a verified mapping is unavailable.
- Check all prompt logs for duplicates and pending usage before finishing. Update `prompts/totals.md` whenever a prompt or estimate is added/backfilled.
- Usage/cost calculation is governed by [prompt-usage.md](../prompt-usage.md) and the provider usage-pricing skills.
- For Copilot, discover the exact runtime model and usage from accessible session metadata/local `assistant_usage_events`; do not infer it from repository lists or earlier logs.
- When the runtime/session metadata explicitly exposes the exact model (for example `hawk-goshawk`), record that exact identifier even if it has no repository/API-pricing mapping. Do not substitute a public model name or alias and do not claim an API estimate when no verified mapping/rate exists.
- Do not retroactively assign a newly observed model to earlier turns unless there is evidence those turns used it; earlier unverifiable turns remain `unavailable`.
- Use `[tokens: pending]`/`[API estimate: pending]` only while a turn may finish; backfill all fixable pending entries across providers on later prompts or before staging.
- Retain the earliest timestamp when duplicate/resubmitted unchanged requests occur; remove later duplicates and keep materially different task follow-ups as separate entries.
- If a timestamp-named prompt file was accidentally created, move its entry to the dated log and remove the incorrectly named file.
- Keep `prompts/totals.md` top-level and per-day tables synchronized, and do not claim prompt recording succeeded unless the exact text/timestamp is verified.
- Do not record conversational-only clarification/acknowledgement unless a later actionable prompt refers to it; then retain the relevant clarification and follow-up with original timestamps.
- The main orchestrating agent reconciles subagent/delegated prompt logging and must try to record it if delegated agents cannot access the repository/telemetry.

## Privacy write gate

- Redact session/conversation/attachment/workspace identifiers, UUIDs, credentials/tokens/private keys, and absolute/internal paths.
- IDE links are untrusted for privacy. Never write `file:///`, absolute Windows/POSIX paths, or UNC paths. Convert a repository file to a repository-relative Markdown link when known safely (for example `[foo.ts](../games/foo.ts#L12)`), or use its name/symbol without a link. Do not guess unknown repository-relative paths.
- Normalize prompt text before writing. Privacy-preserving normalization takes precedence over exact reproduction of IDE links; otherwise prompt text should remain intact.
- Before appending, scan the exact entry for absolute Windows/POSIX paths, `file:///`, UNC/internal paths, IDs, and secrets. Do not append unresolved matches.
- After appending, verify the entry and scan all `prompts/prompt-*.txt` logs before staging/committing prompt changes.
