# oh-my-qwen

**Workflow layer for Qwen Code** — controlled flows that chain Qwen Code's capabilities into OMX-style workflows.

```
/omq:interview → /omq:plan → /omq:ralph → /omq:verify
  (clarify)       (design)      (execute)     (check)
                              ↗
                  /omq:team (parallel)
```

> Qwen Code has the **pieces** (skills, subagents, `/plan`, `/loop`) but no **pipeline**.
> oh-my-qwen provides the **glue** — a controlled flow from scope → plan → execute → verify.

## Quick Start

1. **Install oracle skills** (if not already done):
   ```bash
   cd ~/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli
   bun run src/cli/index.ts install -g -y --agent qwen --with-commands
   ```

2. **Install omq commands** (copy to your Qwen Code config):
   ```bash
   cp commands/omq.md ~/.qwen/commands/omq.md
   cp commands/omq/*.md ~/.qwen/commands/omq/
   ```

3. **Create state directory**:
   ```bash
   mkdir -p ~/.omq
   ```

4. **Restart Qwen Code** — all `/omq:*` commands are now available.

## Commands

| Command | Stage | Purpose | Modes |
|---------|-------|---------|-------|
| `/omq` | Overview | Show workflow diagram + state | — |
| `/omq:interview "..."` | 1. Clarify | Define scope, boundaries, non-goals | `--quick` |
| `/omq:plan` | 2. Design | Architecture, file list, tradeoffs | `--fast` |
| `/omq:ralph` | 3. Execute | Persistent single-owner completion | `--dry-run` |
| `/omq:team N:role "..."` | 3. Execute | Parallel work with worktree isolation | `--cleanup` |
| `/omq:verify` | 4. Check | Build, lint, tests, security scan | `--quick` |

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

## Example Usage Flows

### Flow 1: Small Feature (Single Owner)

> *"Add a dark mode toggle to the settings page"*

```
$ /omq:interview "add a dark mode toggle to the settings page"

→ AI scans codebase for existing theme patterns
→ Asks 3 clarifying questions (storage method, default theme, scope boundaries)
→ Outputs INTERVIEW SUMMARY
→ Scope saved to ~/.omq/scope.md

$ /omq:plan

→ Reads ~/.omq/scope.md
→ Scans existing settings architecture
→ Creates IMPLEMENTATION PLAN:
   - Modify: settings.php (add toggle UI)
   - Modify: theme.css (add dark theme variables)
   - Modify: user_prefs.js (persist preference)
   - Effort: S | Executor: /omq:ralph
→ Asks for approval

→ User: "approve"

$ /omq:ralph

→ Creates branch: omq/20260416-a3f2b1c0
→ Task 1: Add toggle UI to settings.php     ✅ committed
→ Task 2: Add dark theme variables to CSS     ✅ committed
→ Task 3: Persist preference in user_prefs.js ✅ committed
→ Basic verification: syntax pass, build pass
→ Next: /omq:verify

$ /omq:verify

→ Project type: PHP
→ Syntax:    ✅ pass
→ Build:     ⚠️ no build script
→ Tests:     ⚠️ no test suite
→ Plan:      ✅ all 3 items done
→ Security:  ✅ none found
→ Final:     ✅ READY TO MERGE
```

### Flow 2: Quick Fix (Skip Ceremony)

> *"Fix the login timeout being too short"*

```
$ /omq:interview --quick "increase login timeout from 5min to 30min"

→ Skips questions, synthesizes scope directly from args
→ Scope saved (no interview ceremony)

$ /omq:plan --fast

→ Skips codebase scan, uses args only
→ Plan: modify auth.php timeout constant
→ Effort: S | Executor: /omq:ralph

→ User: "approve"

$ /omq:ralph --dry-run

→ 🔨 RALPH DRY-RUN — tasks that would be executed:
  1. Modify timeout constant in auth.php → files: auth.php
  Total: 1 task | Estimated effort: S

→ User: "looks good, run it"

$ /omq:ralph

→ Creates branch, modifies file, commits
→ Basic verification: syntax pass

$ /omq:verify --quick

→ Syntax:    ✅ pass
→ Diff:      auth.php | 2 +-
→ Final:     ✅ READY TO MERGE
```

### Flow 3: Large Migration (Parallel Team)

> *"Migrate the auth module from session-based to JWT"*

```
$ /omq:interview "migrate auth from session-based to JWT auth"

→ Full interview: scans codebase, asks 5 questions
→ Identifies scope: login, session validation, cookie handling, API tokens
→ Out of scope: OAuth, SSO, 2FA (future work)
→ INTERVIEW SUMMARY saved to ~/.omq/scope.md

$ /omq:plan

→ Full plan with architecture analysis
→ Files to Change:
   | auth.php      | Rewrite  | JWT encode/decode, token validation |
   | login.php     | Modify   | Return JWT instead of session       |
   | api.php       | Modify   | Accept Authorization: Bearer header |
   | session.php   | Delete   | no longer needed                    |
   | tests/auth/   | Create   | JWT token tests                     |
→ Effort: L | Executor: /omq:team (parallelizable)

→ User: "approve"

$ /omq:team 3:executor "migrate auth: worker1=auth.php rewrite, worker2=login.php+api.php, worker3=tests"

→ Pre-flight: checks working tree is clean
→ Creates worktrees:
   /Users/jarkius/workspace/project/cis1.5/.omq-worktrees/worker-1
   /Users/jarkius/workspace/project/cis1.5/.omq-worktrees/worker-2
   /Users/jarkius/workspace/project/cis1.5/.omq-worktrees/worker-3
→ Assigns tasks to each worker
→ Workers execute in isolation
→ Conflict detection: worker1 ↔ worker2 both modify auth.php
→ Results:
   Worker 1: ✅ done (rewrote auth.php with JWT)
   Worker 2: ✅ done (updated login.php + api.php)
   Worker 3: ✅ done (created 12 JWT tests)
   Conflicts: worker1 ↔ worker2 on auth.php (both modified)

→ User reviews each worker's changes in their worktrees
→ User: "merge worker 1 and 3, discard worker 2"

$ /omq:verify

→ Full verification of merged changes
→ Tests: ✅ 12/12 pass
→ Security: ✅ no hardcoded secrets
→ Final: ✅ READY TO MERGE

$ /omq:team --cleanup

→ Removes all worktrees, lists remaining branches for manual deletion
```

### Flow 4: Recovery from Interruption

> *"ralph was interrupted mid-execution — resume"*

```
$ cat ~/.omq/stage
execute_complete

$ cat ~/.omq/ralph-checkpoint
3

→ Ralph checkpoint exists at task 3 (out of 5 total)
→ /omq:ralph automatically resumes from task 4

$ /omq:ralph

→ Resumes from task 4 (skips 1-3, already committed)
→ Task 4: ✅ committed
→ Task 5: ✅ committed
→ execute_complete, checkpoint cleared
```

### Flow 5: Status Check

```
$ /omq

→ Shows workflow diagram
→ Current state: verified (from ~/.omq/stage)
→ Last scope: ~/.omq/scope.md (2 hours ago)
→ Last plan: ~/.omq/plan.md (2 hours ago)
→ "What stage are you at? Pick a command above..."
```

## Architecture

```
oh-my-qwen/
├── README.md              ← this file
├── commands/              ← source of truth for all omq commands
│   ├── omq.md             → ~/.qwen/commands/omq.md
│   └── omq/
│       ├── interview.md   → ~/.qwen/commands/omq/interview.md
│       ├── plan.md        → ~/.qwen/commands/omq/plan.md
│       ├── ralph.md       → ~/.qwen/commands/omq/ralph.md
│       ├── team.md        → ~/.qwen/commands/omq/team.md
│       └── verify.md      → ~/.qwen/commands/omq/verify.md
├── plans/                 ← iteration plans (dev history)
│   ├── iteration-1.md
│   ├── iteration-2.md
│   └── iteration-3.md
├── scripts/
│   └── audit.sh           ← command audit tool
└── qwen-config → ~/.qwen/ ← symlink to Qwen Code config
```

## Installation from Source

```bash
# Clone
ghq get Jarkius/oh-my-qwen
cd ~/ghq/github.com/Jarkius/oh-my-qwen

# Or clone directly
git clone https://github.com/Jarkius/oh-my-qwen.git
cd oh-my-qwen

# Install commands
cp commands/omq.md ~/.qwen/commands/omq.md
mkdir -p ~/.qwen/commands/omq
cp commands/omq/*.md ~/.qwen/commands/omq/

# Create state directory
mkdir -p ~/.omq

# Verify
bash scripts/audit.sh
```

## Comparison: OMX vs oh-my-qwen

| Feature | OMX (Codex) | oh-my-qwen (Qwen Code) |
|---------|-------------|------------------------|
| Clarify scope | `$deep-interview` | `/omq:interview` |
| Design + approve | `$ralplan` | `/omq:plan` |
| Execute (single) | `$ralph` | `/omq:ralph` |
| Execute (parallel) | `omx team` (tmux) | `/omq:team` (worktrees + agents) |
| Verify | implicit | `/omq:verify` |
| Statusline | `hud --watch` | `ui.statusLine` config |
| Skills | `.omx/skills/` | `.qwen/skills/` (oracle-skills-cli) |
| Memory | `.omx/` | `ψ/` (inbox, learnings, retrospectives) |
| State persistence | `.omx/` | `~/.omq/` |

## Dependencies

- **Qwen Code** >= 0.14.1
- **arra-oracle-skills-cli** (provides `/recap`, `/rrr`, `/learn`, `/trace`, etc.)
- **jq** — `brew install jq` (for statusline)
- **bc** — included on macOS (for statusline)

## License

MIT
