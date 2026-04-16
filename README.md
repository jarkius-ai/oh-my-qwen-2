# oh-my-qwen

**Workflow layer for Qwen Code** — controlled flows that chain Qwen Code's capabilities into OMX-style workflows.

## The Problem

Qwen Code has the **pieces** (skills, subagents, `/plan`, `/loop`) but no **pipeline**. Tasks are scattered. No controlled flow from scope → plan → execute → verify.

## The Solution

```
/omq:interview → /omq:plan → /omq:ralph → /omq:verify
  (clarify)       (design)      (execute)     (check)
                              ↗
                  /omq:team (parallel)
```

## Commands

| Command | Stage | Purpose |
|---------|-------|---------|
| `/omq` | Overview | Workflow overview + stage routing |
| `/omq:interview "..."` | 1. Clarify | Define scope, boundaries, non-goals |
| `/omq:plan` | 2. Design | Architecture, file list, tradeoffs |
| `/omq:ralph` | 3. Execute | Persistent completion until done + verified |
| `/omq:team N:role "..."` | 3. Execute | Parallel work with git worktree isolation |
| `/omq:verify` | 4. Check | Build, lint, tests, security scan |

## Architecture

```
/Users/jarkius/workspace/lab/oh-my-qwen/
├── README.md                     ← this file
├── qwen-config → ~/.qwen/        ← symlink to Qwen Code config
├── commands/                     ← omq workflow commands (→ ~/.qwen/commands/omq/)
│   └── omq/
│       ├── index.md              ← /omq (overview)
│       ├── interview.md          ← /omq:interview
│       ├── plan.md               ← /omq:plan
│       ├── ralph.md              ← /omq:ralph
│       ├── team.md               ← /omq:team
│       └── verify.md             ← /omq:verify
└── src/                          ← future: TypeScript CLI (doctor, hud, etc.)
```

## Dependencies

- **Qwen Code** >= 0.14.1 (for `ui.statusLine` support)
- **arra-oracle-skills** (installed via `npx arra-oracle-skills install --agent qwen`)
  - Provides: `/recap`, `/rrr`, `/learn`, `/trace`, `/talk-to`, etc.

## Setup

```bash
# 1. Install oracle skills (if not already done)
cd /Users/jarkius/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli
bun run src/cli/index.ts install -g -y --agent qwen --with-commands

# 2. Symlink ~/.qwen into this project (already done)
ln -sfn ~/.qwen /Users/jarkius/workspace/lab/oh-my-qwen/qwen-config

# 3. Start Qwen Code in any project — omq commands are global
qwen
```

## Comparison: OMX vs oh-my-qwen

| Feature | OMX (Codex) | oh-my-qwen (Qwen Code) |
|---------|-------------|------------------------|
| Clarify scope | `$deep-interview` | `/omq:interview` |
| Design + approve | `$ralplan` | `/omq:plan` |
| Execute (single) | `$ralph` | `/omq:ralph` |
| Execute (parallel) | `omx team` (tmux) | `/omq:team` (worktrees + Task) |
| Verify | implicit | `/omq:verify` |
| Statusline | `hud --watch` | `ui.statusLine` config |
| Skills | `.omx/skills/` | `.qwen/skills/` (oracle-skills-cli) |
| Memory | `.omx/` | `ψ/` (inbox, learnings, retrospectives) |

## Todo (Next Pieces to Build)

- [ ] `/omq:doctor` — diagnostics (verify setup, skills, config)
- [ ] `omq hud --watch` — real-time dashboard (WezTerm/tmux pane)
- [ ] Hook system — pre/post execution scripts
- [ ] `/omq:merge` — review + merge worktree changes
- [ ] `/omq:wiki` — search-first markdown knowledge base
