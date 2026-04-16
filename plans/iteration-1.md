# 📋 ITERATION 1 — Foundation Fixes (P0 + Core P1)

## Objective
Fix structural issues blocking omq from being production-ready: remove duplicates, add versioning, add state persistence between stages, add git safety to ralph/team.

## Architecture
- Adopt oracle pattern convention: version tag in description (`v1.0.0 omq`)
- State files in `~/.omq/` (not /tmp) for persistence across command invocations
- Git safety: ralph creates branch, commits per task; team validates clean tree before worktree creation

## Files to Change

| File | Action | Description |
|------|--------|-------------|
| `~/.qwen/commands/omq.md` | Rewrite | Add version tag, remove fake `{{args}}` state, add bare-command behavior |
| `~/.qwen/commands/omq/help.md` | DELETE | Duplicate of omq.md |
| `~/.qwen/commands/omq/index.md` | DELETE | Duplicate of omq.md |
| `~/.qwen/commands/omq/interview.md` | Rewrite | Add version tag, scope handoff to `~/.omq/scope.md`, context awareness step |
| `~/.qwen/commands/omq/plan.md` | Rewrite | Add version tag, read `~/.omq/scope.md`, add effort/executor fields |
| `~/.qwen/commands/omq/ralph.md` | Rewrite | Add version tag, git branch safety, commit discipline, fix Task→run_shell_command, reference `~/.omq/plan.md` |
| `~/.qwen/commands/omq/team.md` | Rewrite | Add version tag, fix worktree path (use git-dir-relative), add pre-flight clean check, fix Task reference |
| `~/.qwen/commands/omq/verify.md` | Rewrite | Add version tag, auto-detect build system, read `~/.omq/plan.md`, add state handoff |
| `~/.omq/` | Create dir | State persistence directory for workflow |

## Dependencies
None — pure file edits and a mkdir

## Migration/Backout
All changes are in `~/.qwen/commands/omq/` — git stash the omq repo to rollback. No system-wide changes.

## Verification
- `bash ~/.qwen/commands/omq/../audit.sh` — all 87+ checks pass
- Each file: has version tag in description, has `{{args}}` handling, has heading
- No duplicate files remain

## Tradeoffs
- State in `~/.omq/` (global) vs `/tmp/omq-*` (session-scoped) → chose `~/.omq/` to match oracle's `ψ/` pattern; survives session restart
- Delete help.md/index.md vs differentiate content → chose delete; omq.md IS the help

## Effort: S (~30 min)
## Executor: /omq:ralph
