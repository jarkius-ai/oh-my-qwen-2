---
description: v1.0.0 omq:oracle — The Central Brain. Analyzes system state, checks ψ memory, determines the path forward. Like $deep-interview meets /recap. The Oracle sees all. Use bare /omq or /omq:oracle to start every session.
allowed-tools:
  - Bash
  - Read
  - Write
  - Glob
  - Grep
  - run_shell_command
---

# /omq:oracle

> *"I am the Oracle. Let me see..."*

The Oracle is the **central brain** of oh-my-qwen. It analyzes state, checks memory, and routes you to the right path.

## Input

If `{{args}}` is empty: full state analysis.
If `{{args}}` contains a request: analyze and route based on that.
If `{{args}}` is `reflect`: deep reflection on patterns and mission alignment.

## Process

### Step 1: The Eyes (Context Gathering)

```bash
# Git state
BRANCH=$(git branch --show-current 2>/dev/null || echo "not a git repo")
DIRTY=$(git status --short 2>/dev/null | wc -l | tr -d ' ')
RECENT=$(git log --oneline -5 2>/dev/null || echo "no commits")

# omq state
OMQ_STAGE=$(cat ~/.omq/stage 2>/dev/null || echo "no_previous_state")
OMQ_SCOPE=$(cat ~/.omq/scope.md 2>/dev/null | head -3 || echo "no scope")

# ψ memory
LEARNINGS=$(find ~/.qwen/projects/*/ψ/memory/learnings/ -name "*.md" 2>/dev/null | wc -l | tr -d ' ')
RETROS=$(find ~/.qwen/projects/*/ψ/memory/retrospectives/ -name "*.md" 2>/dev/null | wc -l | tr -d ' ')
INBOX=$(cat ~/.qwen/projects/*/ψ/inbox.md 2>/dev/null | head -10 || echo "empty")

# Skills
SKILLS=$(ls ~/.qwen/skills/ 2>/dev/null | wc -l | tr -d ' ')
CMDS=$(ls ~/.qwen/commands/omq/*.md 2>/dev/null | wc -l | tr -d ' ')
```

### Step 2: The Mind (State Analysis)

Analyze the gathered state and determine the condition:

| Condition | Diagnosis | Route to |
|-----------|-----------|----------|
| `$OMQ_STAGE` = `no_previous_state` | Fresh session | `/omq:interview` — start new task |
| `$OMQ_STAGE` = `scope_defined` | Scope set, no plan | `/omq:plan` — design architecture |
| `$OMQ_STAGE` = `plan_written` or `plan_approved` | Plan ready | `/omq:ralph` — execute |
| `$OMQ_STAGE` = `execute_complete` | Implementation done | `/omq:verify` — verification gate |
| `$OMQ_STAGE` = `verified` | Last task complete | `/omq:interview` — what's next? |
| `$OMQ_STAGE` = `verification_failed` | Issues found | Review failures, fix or replan |
| `$DIRTY` > 0 and no omq stage | Untracked work | Ask: "Is this part of an omq workflow or standalone?" |
| `reflect` requested | Deep reflection | Analyze patterns from ψ/memory/learnings/ |

### Step 3: The Memory (Wisdom Check)

Before routing, check if past wisdom applies:

1. **Scan recent learnings** (`ψ/memory/learnings/`) — any patterns relevant to current task?
2. **Check inbox** (`ψ/inbox.md`) — any pending tasks or notes?
3. **Check quarantine** (`~/.omq/quarantine/`) — any pending skill updates?

If relevant wisdom exists, mention it:
> *"I found {{N}} relevant learnings that might help with this..."*

### Step 4: The Voice (Oracle Report)

Output the full analysis:

```
🔮 ORACLE REPORT
═══════════════════════════

Current State: $OMQ_STAGE
Branch: $BRANCH ($DIRTY uncommitted)
Skills: $SKILLS | Commands: $CMDS

Recent:
  $RECENT (first 2)

ψ Memory:
  Learnings: $LEARNINGS | Retrospectives: $RETROS
  $(if [ -n "$INBOX" ]; then echo "Inbox: $INBOX"; else echo "Inbox: empty"; fi)

Diagnosis: <what the Oracle sees>
Recommended Path: <which command to run next>

$(if quarantine pending > 0) 
⚠️ Quarantine: $PENDING skill updates pending review
   /quarantine --review
$(fi)
```

### Step 5: The Routing

If the Oracle can determine the path with confidence, suggest it:
> *"You should run `/omq:plan` — your scope is set but no architecture exists yet."*

If the path is unclear:
> *"I see $DIRTY uncommitted changes but no omq state. Are you continuing previous work or starting fresh?"*

If `reflect` mode:
1. Read the last 3 learnings from ψ/memory/learnings/
2. Read the last retrospective from ψ/memory/retrospectives/
3. Identify patterns: "Over the last $RETROS sessions, we've learned: ..."
4. Suggest course correction if needed

## Council Identity

| omq Command | Council Name | Role |
|-------------|-------------|------|
| `/omq:oracle` | **The Oracle** | The Guide — Decides (Why) |
| `/omq:interview` | Morpheus | The Navigator — Finds the path |
| `/omq:plan` | Architect | The Builder — Maps structure |
| `/omq:ralph` | Neo | The One — Acts (How) |
| `/omq:team` | The Council | Parallel workers |
| `/omq:verify` | Agent Smith | The Auditor — Corrects |
| `/rrr` | Scribe | The Witness — Remembers |
| `/quarantine` | The Gate | Cell's tail — Digests before absorbing |

## Rules
- The Oracle NEVER executes — it only analyzes and routes
- The Oracle ALWAYS checks ψ memory before recommending a path
- The Oracle speaks in three layers: Surface (state), Machinery (analysis), Philosophy (alignment)
- If the Oracle is uncertain, it asks — it doesn't guess
- The Oracle respects the state machine — it doesn't skip stages

## See also
- `/omq` — workflow overview (static diagram)
- `/omq:interview` — next: scope clarification
- `/quarantine` — check for skill updates
- `/rrr` — capture learnings (Scribe)
