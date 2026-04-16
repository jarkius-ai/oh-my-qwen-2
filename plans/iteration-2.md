# 📋 ITERATION 2 — Polish & Consistency (P2)

## Objective
Fix remaining P2 issues: clean up allowed-tools, add cross-references, add approval state machine, fix branch naming, add fallback verification.

## Architecture
- Remove `Task` from allowed-tools (not a Qwen Code tool), rely on `run_shell_command` and `Task` agent tool
- Add `## See also` footer to each command for cross-referencing
- Add explicit state transitions: `scope_defined` → `plan_written` → `plan_approved` → `execute_complete` → `verified`
- Fix ralph branch naming: `omq/<date>-<random>` instead of `omq/<date>-<time>`

## Files to Change

| File | Action | Description |
|------|--------|-------------|
| `~/.qwen/commands/omq.md` | Edit | Remove allowed-tools (entry point doesn't need it), add cross-ref footer |
| `~/.qwen/commands/omq/interview.md` | Edit | Remove `Task` from allowed-tools, add cross-ref, add empty-args handling |
| `~/.qwen/commands/omq/plan.md` | Edit | Remove `Task` from allowed-tools, add approval state machine, cross-ref |
| `~/.qwen/commands/omq/ralph.md` | Edit | Remove `Task` from allowed-tools, fix branch name (random suffix), cross-ref |
| `~/.qwen/commands/omq/team.md` | Edit | Remove `Task` from allowed-tools, cross-ref |
| `~/.qwen/commands/omq/verify.md` | Edit | Remove `Task` from allowed-tools, add fallback for unknown project type, cross-ref |

## Dependencies
None

## Migration/Backout
All changes in `~/.qwen/commands/omq/` — revert from git. No system-wide changes.

## Verification
- `grep -r 'Task' ~/.qwen/commands/omq/` — no references to Task as a tool
- Every file has `## See also` footer
- Branch name includes random suffix
- verify.md has "unknown project" fallback

## Tradeoffs
- Remove `Task` from allowed-tools vs keep it (Qwen Code may have a Task tool internally) → chose remove to match documented toolset; if Qwen Code adds Task tool later, re-add
- Random suffix in branch name vs sequential → chose random to avoid collision across sessions

## Effort: S (~20 min)
## Executor: /omq:ralph
