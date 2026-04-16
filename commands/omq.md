---
description: v1.0.0 omq — Oh-My-Qwen workflow entry point. The controlled flow: interview → plan → ralph/team → verify. Use bare /omq to see workflow diagram, /omq:<command> to enter a stage.
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
---

# /omq

## Oh-My-Qwen Workflow

```
┌─────────────┐    ┌────────────┐    ┌──────────────┐    ┌──────────┐
│ /omq:       │───▶│ /omq:plan  │───▶│ /omq:ralph   │───▶│ /omq:    │
│ interview   │    │            │    │              │    │ verify   │
│             │    │ (approve)  │    │ /omq:team    │    │          │
│ Clarify     │    │ Design     │    │ (execute)    │    │ (check)  │
│ scope       │    │ + tradeoff │    │              │    │          │
└─────────────┘    └────────────┘    └──────────────┘    └──────────┘
```

## Commands

| Command | Stage | Purpose | Modes |
|---------|-------|---------|-------|
| `/omq` | Overview | Show this workflow diagram | — |
| `/omq:interview "..."` | 1. Clarify | Define scope, boundaries, non-goals | `--quick` (skip questions if scope obvious) |
| `/omq:plan` | 2. Design | Architecture, file list, tradeoffs | `--fast` (skip codebase scan) |
| `/omq:ralph` | 3. Execute | Persistent single-owner completion | `--dry-run` (list tasks without executing) |
| `/omq:team N:role "..."` | 3. Execute | Parallel work with worktree isolation | `--cleanup` (remove all worktrees) |
| `/omq:verify` | 4. Check | Build, lint, tests, security scan | `--quick` (syntax + diff only) |

## State Machine

Workflow state persists in `~/.omq/`:

| State | Meaning | Set by |
|-------|---------|--------|
| `scope_defined` | Interview complete | `/omq:interview` |
| `plan_written` | Plan drafted | `/omq:plan` |
| `plan_approved` | Human approved plan | `/omq:plan` (after user says "approve") |
| `execute_complete` | Ralph/team finished | `/omq:ralph` or `/omq:team` |
| `verified` | All checks passed | `/omq:verify` |
| `verification_failed` | Checks failed | `/omq:verify` |

Check current state: `cat ~/.omq/stage`

## Quick Start

```
# Full workflow (small task)
/omq:interview "add dark mode toggle to settings"
/omq:plan
# → review plan → approve
/omq:ralph
# → implementation runs → verification
/omq:verify

# Quick rerun (scope already known)
/omq:interview --quick "fix login timeout"
/omq:plan --fast
/omq:ralph --dry-run    # preview tasks first
/omq:ralph              # execute
/omq:verify --quick     # syntax + diff only
```

What stage are you at? Pick a command above, or describe what you want to do.

## See also
- `/omq:interview` — scope clarification
- `/omq:plan` — architecture and approval
- `/omq:ralph` — persistent execution
- `/omq:team` — parallel execution
- `/omq:verify` — verification gate
