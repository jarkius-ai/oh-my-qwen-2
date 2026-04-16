# 📋 ITERATION 3 — Depth & Edge Cases

## Objective
Add depth to each command: empty-args handling, error recovery, mode flags, and real-world edge cases that the audit didn't cover.

## Architecture
- Each command gets explicit error recovery paths
- interview.md gets mode flag: `--quick` (skip questions if scope is obvious)
- plan.md gets `--fast` mode (skip codebase scan, use provided args only)
- ralph.md gets `--dry-run` mode (list tasks without executing)
- team.md gets `--cleanup` mode (remove all worktrees)
- verify.md gets `--quick` mode (syntax + diff only, skip build/tests)

## Files to Change

| File | Action | Description |
|------|--------|-------------|
| `~/.qwen/commands/omq.md` | Edit | Document mode flags in overview table |
| `~/.qwen/commands/omq/interview.md` | Edit | Add `--quick` mode, improve empty-args UX |
| `~/.qwen/commands/omq/plan.md` | Edit | Add `--fast` mode, add complexity rating |
| `~/.qwen/commands/omq/ralph.md` | Edit | Add `--dry-run` mode, add resume-from-checkpoint |
| `~/.qwen/commands/omq/team.md` | Edit | Add `--cleanup` mode, add worker conflict detection |
| `~/.qwen/commands/omq/verify.md` | Edit | Add `--quick` mode, add diff-stat summary |

## Dependencies
None

## Migration/Backout
Revert from git. No system-wide changes.

## Verification
- Each file has mode flag documentation
- Mode flags are parseable from `{{args}}`
- No breaking changes to existing behavior

## Tradeoffs
- Mode flags add complexity but reduce ceremony for repeat runs
- `--dry-run` is essential for ralph safety — users want to see the task list before committing
- `--cleanup` prevents worktree accumulation

## Effort: M (~25 min)
## Executor: /omq:ralph
