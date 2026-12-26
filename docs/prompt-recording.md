# Prompt Recording and Privacy

## Recording

- Every agent must attempt to record eligible task prompts and materially new task follow-ups unless the user opts out.
- Record only prompts that request or advance work; for an actionable follow-up referring to earlier clarification, include that relevant clarification with its original timestamp.
- Append to `prompts/prompt-DD-MM-YY.txt` using the message date; never put a time in the filename or create timestamp-named prompt files.
- Include timestamp, provider, exact model ID, token/credit usage, and API/plan estimate. Use `unavailable` rather than guessing when telemetry or a verified mapping is unavailable.
- Check all prompt logs for duplicates and pending usage before finishing. Update `prompts/totals.md` whenever a prompt or estimate is added/backfilled.
- Usage/cost calculation is governed by [prompt-usage.md](../prompt-usage.md) and the provider usage-pricing skills.

## Privacy write gate

- Redact session/conversation/attachment/workspace identifiers, UUIDs, credentials/tokens/private keys, and absolute/internal paths.
- IDE links are untrusted for privacy. Never write `file:///`, absolute Windows/POSIX paths, or UNC paths. Convert a repository file to a repository-relative Markdown link when known safely (for example `[foo.ts](../games/foo.ts#L12)`), or use its name/symbol without a link. Do not guess unknown repository-relative paths.
- Normalize prompt text before writing. Privacy-preserving normalization takes precedence over exact reproduction of IDE links; otherwise prompt text should remain intact.
- Before appending, scan the exact entry for absolute Windows/POSIX paths, `file:///`, UNC/internal paths, IDs, and secrets. Do not append unresolved matches.
- After appending, verify the entry and scan all `prompts/prompt-*.txt` logs before staging/committing prompt changes.
