# Git and Commit Workflow

- Treat the directory containing `AGENTS.md` and `package.json` as the repository/app root regardless of parent Git metadata.
- Run Git commands from that root. Verify `git rev-parse --show-toplevel` before staging/committing.
- If the app root has no `.git`, initialize it there (never from a parent); do not configure a remote.
- After validation, inspect the app-root worktree and run `git add .` unless the user said not to stage.
- Once complete and staged, ask whether to commit using an editable, prefilled commit-message field. Never commit without explicit confirmation.
- Attribute AI-assisted commits: Copilot commits include `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`; if another assistant has no verified co-author email, include `Assisted-by: <assistant>`.
- Before executing a commit, verify the exact Copilot co-author trailer: `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`. Copy this exact value rather than manually recomposing or typing the address.
- After executing a commit, inspect `git show -s --format=%B HEAD` and verify the exact required trailer is present. Do not report the commit successfully until this check passes.
- If declined/cancelled, leave changes staged and do not commit.
