# oh-my-qwen

**Oracle skills + workflow layer for Qwen Code.** One soul: skills, commands, and omq workflow in one package.

```
/omq:interview → /omq:plan → /omq:ralph → /omq:verify
  (clarify)       (design)      (execute)     (check)
                              ↗
                  /omq:team (parallel)
```

## Quick Install

```bash
git clone https://github.com/Jarkius/oh-my-qwen.git
cd oh-my-qwen
bash scripts/setup.sh
```

That's it. One command. Everything installed.

## What You Get

### Oracle Skills (29 skills)

Session management, code exploration, multi-agent coordination, skill metabolism:

| Skill | Command | Purpose |
|-------|---------|---------|
| `/absorb` | **NEW** Absorption engine | Fetch, digest, adapt external skills/plugins from GitHub, local paths, URLs |
| `/digest` | **NEW** Digestion engine | Analyze skills, extract reusable patterns, build pattern catalog |
| `/recap` | Session orientation | Where are we? What's pending? Git state, handoffs |
| `/rrr` | Retrospective | Capture learnings, diary, next steps |
| `/learn` | Code exploration | Study a repo with parallel agents |
| `/trace` | Deep code search | Find projects, code, knowledge across git history |
| `/xray` | Memory inspection | What does the AI remember? |
| `/dig` | Session mining | Past sessions, timeline, gaps |
| `/standup` | Daily check | Pending tasks, appointments, schedule |
| `/forward` | Handoff | Create plan for next session |
| `/inbox` | Message system | Notes, tasks, messages between agents |
| `/talk-to` | Inter-agent chat | Talk to another Oracle agent |
| `/contacts` | Agent registry | Who can I talk to? |
| `/awaken` | Oracle birth | Create a new Oracle identity |
| `/go` | Profile switch | standard / full / lab skill profiles |
| `/quarantine` | The Gate | Review and approve updates before blending |
| `/philosophy` | Oracle principles | The 6 Principles + Rule 7 |
| ... and 12 more | | |

### omq Workflow Commands (6 commands)

The **controlled flow** that chains Qwen Code's capabilities into a pipeline:

| Command | Stage | Purpose | Modes |
|---------|-------|---------|-------|
| `/omq` | Overview | Workflow diagram + state | — |
| `/omq:interview "..."` | 1. Clarify | Define scope, boundaries, non-goals | `--quick` |
| `/omq:plan` | 2. Design | Architecture, file list, tradeoffs | `--fast` |
| `/omq:ralph` | 3. Execute | Persistent single-owner completion | `--dry-run` |
| `/omq:team N:role "..."` | 3. Execute | Parallel work with worktree isolation | `--cleanup` |
| `/omq:verify` | 4. Check | Build, lint, tests, security scan | `--quick` |

### State Machine

Workflow state persists in `~/.omq/`:

| State | Meaning | Set by |
|-------|---------|--------|
| `scope_defined` | Interview complete | `/omq:interview` |
| `plan_written` | Plan drafted | `/omq:plan` |
| `plan_approved` | Human approved plan | `/omq:plan` |
| `execute_complete` | Ralph/team finished | `/omq:ralph` or `/omq:team` |
| `verified` | All checks passed | `/omq:verify` |
| `verification_failed` | Checks failed | `/omq:verify` |

## Example Usage Flows

### Flow 1: Small Feature

```
$ /omq:interview "add a dark mode toggle to the settings page"
→ AI scans codebase, asks clarifying questions
→ Scope saved to ~/.omq/scope.md

$ /omq:plan
→ Reads scope, creates implementation plan with file list
→ Asks for approval → User: "approve"

$ /omq:ralph
→ Creates branch, implements, commits per task
→ Basic verification passes

$ /omq:verify
→ Full check: syntax, tests, security, plan alignment
→ ✅ READY TO MERGE
```

### Flow 2: Quick Fix

```
$ /omq:interview --quick "increase login timeout from 5min to 30min"
$ /omq:plan --fast
→ approve
$ /omq:ralph --dry-run    # preview tasks first
$ /omq:ralph              # execute
$ /omq:verify --quick     # syntax + diff only
```

### Flow 3: Large Migration (Parallel)

```
$ /omq:interview "migrate auth from session-based to JWT"
$ /omq:plan
→ Effort: L | Executor: /omq:team
→ approve

$ /omq:team 3:executor "migrate auth: worker1=auth.php, worker2=login.php+api.php, worker3=tests"
→ Creates isolated worktrees
→ Workers execute in parallel
→ Conflict detection reports overlaps
→ Human reviews and picks which workers to merge

$ /omq:verify
$ /omq:team --cleanup    # remove worktrees
```

### Flow 4: The Full Session

```
/start Qwen Code
/recap                    → orient: where did we leave off?
/omq:interview "..."      → define scope
/omq:plan                 → design + approval
/omq:ralph                → execute
/omq:verify               → verification gate
/rrr                      → retrospective: capture learnings
/forward                  → handoff to next session
```

## Architecture

```
oh-my-qwen/
├── commands/              ← omq workflow commands
│   ├── omq.md             → ~/.qwen/commands/omq.md
│   └── omq/
│       ├── interview.md
│       ├── plan.md
│       ├── ralph.md
│       ├── team.md
│       └── verify.md
├── scripts/
│   ├── setup.sh           ← ONE command to install everything
│   └── audit.sh           ← verify all commands are healthy
├── src/cli/               ← skill installer CLI (TypeScript/Bun)
├── src/skills/            ← 27 oracle skills (SKILL.md files)
├── src/commands/          ← command templates for all agents
├── src/hooks/             ← hook system
├── plans/                 ← iteration history (dev)
└── README.md              ← this file
```

## CLI Usage

The bundled CLI installs skills to Qwen Code (and 17 other agents):

```bash
# Install all skills for Qwen Code
bun run src/cli/index.ts install -g -y --agent qwen --with-commands

# Install specific skills only
bun run src/cli/index.ts install -g -y --agent qwen -s recap rrr trace

# List available skills
bun run src/cli/index.ts list

# Show supported agents
bun run src/cli/index.ts agents

# Uninstall
bun run src/cli/index.ts uninstall -g -y --agent qwen
```

### Supported Agents (18)

Qwen Code, Claude Code, Codex, OpenCode, Cursor, Gemini CLI, Amp, Kilo Code,
Roo Code, Goose, Antigravity, GitHub Copilot, OpenClaw, Droid, Windsurf,
Cline, Aider, Continue, Zed.

## Dependencies

- **Qwen Code** >= 0.14.1
- **Bun** — `brew install bun` (for the CLI)
- **jq** — `brew install jq` (for statusline)
- **bc** — included on macOS (for statusline)

## Origins

This project absorbs and evolves the **arra-oracle-skills-cli** ecosystem
([Soul-Brews-Studio](https://github.com/Soul-Brews-Studio/arra-oracle-skills-cli))
into a Qwen-first codebase. The original 27 oracle skills were created by
Nat Weerawan and the Soul Brews Studio community. oh-my-qwen extends them with:

- Qwen Code agent support (installed to `~/.qwen/`)
- omq workflow commands (`/omq:interview`, `/omq:plan`, `/omq:ralph`, etc.)
- State persistence (`~/.omq/`)
- Controlled pipeline: clarify → design → execute → verify
- Mode flags (`--quick`, `--fast`, `--dry-run`, `--cleanup`)

## License

MIT
