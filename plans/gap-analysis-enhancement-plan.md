# Gap Analysis & Enhancement Plan: oh-my-qwen

## Executive Summary

This document analyzes **oh-my-qwen** against two reference implementations:
- **taches-cc-resources** (glittercowboy) - 27 commands, 9 skills, 3 agents
- **get-shit-done** (gsd-build) - 90+ commands, 30+ agents, full SDK, hooks system

**Current State of oh-my-qwen:**
- ✅ 27 Oracle skills (solid foundation)
- ✅ 6 omq workflow commands (interview → plan → ralph → team → verify)
- ✅ CLI installer with 18 agent support
- ✅ Basic hooks system (4 shell scripts)
- ✅ State machine persistence (~/.omq/)

**Critical Gaps Identified:**
1. **No subagent architecture** - Missing specialized agent definitions for parallel work
2. **Limited command ecosystem** - Only 6 workflow commands vs 90+ in GSD
3. **No SDK or programmatic API** - Cannot query state/roadmap programmatically
4. **Minimal hook system** - 4 shell scripts vs 10 JS/shell hooks in GSD
5. **No templates system** - Missing PLAN.md, ROADMAP.md, CONTEXT.md templates
6. **No validation/Nyquist layer** - No automated test coverage mapping
7. **No UI design contract** - Missing ui-phase/ui-review workflow
8. **No knowledge graph** - Missing graphify capability
9. **Limited meta-prompting** - No create-prompt/run-prompt separation
10. **No todo management** - Missing add-to-todos/check-todos workflow

---

## Detailed Gap Analysis

### 1. Subagent Architecture

**Reference (GSD):** 30+ specialized agents
- gsd-planner, gsd-executor, gsd-verifier, gsd-debugger
- gsd-ui-researcher, gsd-code-reviewer, gsd-security-auditor
- Each agent is a dedicated markdown file with specific system prompts

**Current (oh-my-qwen):** 
- Only `/talk-to` for inter-agent chat
- No predefined specialized agents

**Missing:**
```
src/agents/
├── planner.md           # Phase planning specialist
├── executor.md          # Implementation specialist
├── verifier.md          # Verification/testing specialist
├── researcher.md        # Codebase/domain research
├── debugger.md          # Systematic debugging
├── ui-designer.md       # UI/UX design contracts
├── security-auditor.md  # Security review
└── code-reviewer.md     # Code quality review
```

**Priority:** 🔴 CRITICAL

---

### 2. Command Ecosystem

**Reference (GSD):** 90+ commands organized by workflow stage
- Planning: `/gsd-new-project`, `/gsd-plan-phase`, `/gsd-discuss-phase`
- Execution: `/gsd-execute-phase`, `/gsd-do`, `/gsd-fast`
- Verification: `/gsd-verify-work`, `/gsd-code-review`, `/gsd-audit-milestone`
- Research: `/gsd-intel`, `/gsd-map-codebase`, `/gsd-graphify`
- Management: `/gsd-add-todo`, `/gsd-check-todos`, `/gsd-inbox`

**Reference (TÂCHES):** 27 commands
- Meta-prompting: `/create-prompt`, `/run-prompt`
- Todo management: `/add-to-todos`, `/check-todos`
- Context handoff: `/whats-next`
- Creation: `/create-agent-skill`, `/create-meta-prompt`, `/create-slash-command`

**Current (oh-my-qwen):** 6 commands only
- `/omq:interview`, `/omq:plan`, `/omq:ralph`, `/omq:team`, `/omq:verify`

**Missing Commands (Priority Order):**

| Command | Purpose | Priority |
|---------|---------|----------|
| `/omq:todo add` | Capture tasks mid-session | 🔴 |
| `/omq:todo check` | Resume captured tasks | 🔴 |
| `/omq:research` | Parallel codebase research | 🔴 |
| `/omq:debug` | Systematic debugging workflow | 🔴 |
| `/omq:review` | Code review before merge | 🟡 |
| `/omq:handoff` | Context handoff document | 🟡 |
| `/omq:settings` | Configure workflow options | 🟡 |
| `/omq:progress` | Show project progress | 🟡 |
| `/omq:backlog` | Manage feature backlog | 🟢 |
| `/omq:ship` | Create PR/release | 🟢 |

**Priority:** 🔴 CRITICAL

---

### 3. SDK & Programmatic API

**Reference (GSD):** Full TypeScript SDK
```
sdk/
├── src/
│   ├── query.ts         # Registry-based queries
│   ├── state.ts         # State management
│   ├── roadmap.ts       # Roadmap queries
│   └── errors.ts        # Classified errors
├── package.json
└── docs/
```

**Features:**
- `gsd query state` - Get current workflow state
- `gsd query roadmap` - Query phase lifecycle
- `gsd query config` - Configuration access
- Typed error handlers

**Current (oh-my-qwen):** No SDK

**Missing:**
```
src/sdk/
├── index.ts
├── query.ts            # State/roadmap/config queries
├── state.ts            # ~/.omq/ state management
├── types.ts            # TypeScript interfaces
└── cli.ts              # bun run src/sdk/cli.ts query ...
```

**Priority:** 🟡 HIGH

---

### 4. Hook System

**Reference (GSD):** 10 hooks (JS + shell)
```
hooks/
├── gsd-context-monitor.js    # Monitor context usage
├── gsd-prompt-guard.js       # Prevent prompt injection
├── gsd-read-guard.js         # Guard read operations
├── gsd-workflow-guard.js     # Enforce workflow state
├── gsd-statusline.js         # Terminal status line
├── gsd-check-update.js       # Version check
├── gsd-validate-commit.sh    # Commit validation
├── gsd-phase-boundary.sh     # Phase transition guard
└── gsd-session-state.sh      # Session persistence
```

**Current (oh-my-qwen):** 4 basic shell hooks
```
hooks/
├── auto-scale.sh
├── safety-check.sh
├── session-start.sh
└── statusline-command.sh
```

**Missing Hooks:**
- Context monitor (prevent context rot)
- Prompt guard (security)
- Workflow guard (state enforcement)
- Update checker
- Commit validator

**Priority:** 🟡 HIGH

---

### 5. Templates System

**Reference (GSD):** Comprehensive templates
```
get-shit-done/templates/
├── milestone.md
├── context.md
├── VALIDATION.md
├── discussion-log.md
├── planner-subagent-prompt.md
└── research-project/
    ├── STACK.md
    ├── ARCHITECTURE.md
    ├── PITFALLS.md
    └── FEATURES.md
```

**Reference (TÂCHES):**
```
skills/create-plans/references/
├── scope-estimation.md
├── checkpoints.md
├── cli-automation.md
└── deviation-rules.md
```

**Current (oh-my-qwen):** No templates

**Missing Templates:**
```
src/templates/
├── PLAN.md.ejs             # Phase plan template
├── ROADMAP.md.ejs          # Project roadmap
├── CONTEXT.md.ejs          # Session context
├── SCOPE.md.ejs            # Interview output
├── VALIDATION.md.ejs       # Test coverage map
├── HANDOFF.md.ejs          # Session handoff
└── RETRO.md.ejs            # Retrospective format
```

**Priority:** 🟡 HIGH

---

### 6. Validation/Nyquist Layer

**Reference (GSD):** Automated test coverage mapping
- Maps requirements to test commands BEFORE implementation
- Enforces verification criteria in planning
- Creates `{phase}-VALIDATION.md` feedback contract
- Retroactive validation via `/gsd-validate-phase`

**Current (oh-my-qwen):** Basic verification only
- `/omq:verify` runs post-implementation
- No pre-planning test mapping
- No coverage gap detection

**Missing:**
```
commands/omq/validate-phase.md   # Retroactive validation
commands/omq/map-tests.md        # Test coverage mapping
src/skills/nyquist/SKILL.md      # Nyquist validator skill
```

**Priority:** 🟡 HIGH

---

### 7. UI Design Contract

**Reference (GSD):** UI phase workflow
- `/gsd-ui-phase` - Generate UI-SPEC.md design contract
- `/gsd-ui-review` - 6-pillar visual audit
- Locks spacing scale, color contract, copywriting standard BEFORE execution

**Current (oh-my-qwen):** No UI-specific workflow

**Missing:**
```
commands/omq/ui-phase.md
commands/omq/ui-review.md
src/skills/ui-designer/SKILL.md
src/templates/UI-SPEC.md.ejs
```

**Priority:** 🟢 MEDIUM (if building frontend apps)

---

### 8. Knowledge Graph

**Reference (GSD):** `/gsd-graphify`
- Brings knowledge graphs to planning agents
- Richer context connections
- Cross-reference discovery

**Current (oh-my-qwen):** No graph capabilities

**Missing:**
```
commands/omq/graphify.md
src/skills/graphify/SKILL.md
```

**Priority:** 🟢 MEDIUM

---

### 9. Meta-Prompting System

**Reference (TÂCHES):** Separated planning from execution
```
/create-prompt  → Generate optimized prompt with XML structure
/run-prompt     → Execute saved prompt in fresh sub-agent context
```

**Current (oh-my-qwen):** Direct execution only

**Missing:**
```
commands/omq/create-prompt.md
commands/omq/run-prompt.md
```

**Priority:** 🟢 MEDIUM

---

### 10. Todo Management

**Reference (TÂCHES):** Context-aware todos
```
/add-to-todos   → Capture tasks mid-conversation with full context
/check-todos    → Resume work on captured tasks later
```

**Current (oh-my-qwen):** No todo system

**Missing:**
```
commands/omq/todo.md         # Main todo command
commands/omq/todos/
├── add.md                   # Add task
├── check.md                 # Review pending
├── complete.md              # Mark done
└── list.md                  # List all
src/skills/todo-manager/SKILL.md
```

**Priority:** 🔴 CRITICAL

---

## Enhancement Roadmap

### Phase 1: Foundation (Week 1-2)
**Goal:** Match core functionality of references

1. **Subagent Architecture** (3 days)
   - Create 8 core agent definitions
   - Integrate with `/omq:team` command
   - Add agent discovery to CLI

2. **Todo Management** (2 days)
   - Implement `/omq:todo` command family
   - Create todo persistence (~/.omq/todos/)
   - Add context capture

3. **Command Expansion** (5 days)
   - Add 10 high-priority commands
   - Create command templates
   - Document workflows

**Deliverables:**
- 8 subagent definitions
- 16 new commands (total: 22)
- Todo management system

---

### Phase 2: Infrastructure (Week 3-4)
**Goal:** Build SDK and hook system

4. **SDK Development** (4 days)
   - Create query API
   - State management module
   - CLI interface for SDK

5. **Hook System Expansion** (4 days)
   - Port GSD hooks to oh-my-qwen
   - Add context monitor
   - Add workflow guards
   - Add update checker

6. **Templates System** (2 days)
   - Create 7 core templates
   - Add template rendering to CLI
   - Document template customization

**Deliverables:**
- Working SDK with query/state/config
- 6 new hooks (total: 10)
- Template engine + 7 templates

---

### Phase 3: Advanced Features (Week 5-6)
**Goal:** Match advanced capabilities

7. **Nyquist Validation** (3 days)
   - Test coverage mapping
   - Validation.md generation
   - Retroactive validation command

8. **Meta-Prompting** (2 days)
   - Create-prompt command
   - Run-prompt command
   - Prompt optimization templates

9. **Research Commands** (3 days)
   - `/omq:research` parallel research
   - `/omq:map-codebase` codebase mapper
   - `/omq:intel` intelligence gathering

**Deliverables:**
- Nyquist validation layer
- Meta-prompting workflow
- 5 research commands

---

### Phase 4: Polish & Integration (Week 7-8)
**Goal:** Refine and document

10. **UI Design Contract** (optional, 2 days)
    - UI-phase command
    - UI-review command
    - UI-SPEC template

11. **Knowledge Graph** (2 days)
    - Graphify command
    - Graph visualization

12. **Documentation** (4 days)
    - User guide (match GSD quality)
    - Command reference
    - Agent reference
    - Migration guide from GSD/TÂCHES

**Deliverables:**
- Complete documentation
- Optional UI/graph features
- Migration guides

---

## Implementation Strategy

### Absorb, Don't Copy

**From TÂCHES:**
- ✅ Meta-prompting philosophy (separate planning from execution)
- ✅ Todo management with context capture
- ✅ Hierarchical planning principles (solo developer + Claude)
- ✅ Context handoff patterns

**From GSD:**
- ✅ Spec-driven development workflow
- ✅ Nyquist validation layer
- ✅ SDK/query architecture
- ✅ Comprehensive hook system
- ✅ Agent specialization pattern

**oh-my-qwen Unique Value:**
- ✅ Oracle skills integration (27 existing skills)
- ✅ omq state machine (scope_defined → plan_written → execute_complete → verified)
- ✅ Multi-agent profiles (standard/full/lab)
- ✅ 18-agent support via CLI

### Key Differentiators

1. **Oracle Skills + Workflow Layer**
   - GSD has commands only
   - TÂCHES has skills only
   - oh-my-qwen has BOTH

2. **State Machine Persistence**
   - GSD uses file-based state (.gsd/)
   - oh-my-qwen uses structured state (~/.omq/)
   - Better for resumption and handoffs

3. **Profile System**
   - Standard/Full/Lab skill profiles
   - Not present in either reference

---

## Risk Assessment

### Technical Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Hook compatibility | Medium | Test across all 18 agents |
| SDK complexity | Low | Start minimal, expand iteratively |
| Template conflicts | Low | Use EJS with clear delimiters |

### Adoption Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Feature bloat | High | Phase rollout, gather feedback |
| Learning curve | Medium | Excellent docs, migration guides |
| Breaking changes | Medium | Semantic versioning, deprecation warnings |

---

## Success Metrics

### Quantitative
- [ ] 50+ commands (currently 6)
- [ ] 15+ subagents (currently 0)
- [ ] 10+ hooks (currently 4)
- [ ] 10+ templates (currently 0)
- [ ] SDK with 5+ query types
- [ ] 100% test coverage for SDK

### Qualitative
- [ ] Can migrate GSD users seamlessly
- [ ] Can migrate TÂCHES users seamlessly
- [ ] Documentation matches reference quality
- [ ] Community contributions increase

---

## Next Steps

1. **Immediate (This Week):**
   - [ ] Create subagent architecture (8 agents)
   - [ ] Implement todo management
   - [ ] Add 5 critical commands

2. **Short-term (Month 1):**
   - [ ] Complete Phase 1 & 2 deliverables
   - [ ] Beta test with existing users
   - [ ] Gather feedback on new features

3. **Long-term (Month 2-3):**
   - [ ] Complete all 4 phases
   - [ ] Publish migration guides
   - [ ] Community outreach

---

## Appendix: File Structure After Enhancement

```
oh-my-qwen/
├── commands/
│   ├── omq.md                    # Workflow overview
│   └── omq/
│       ├── interview.md
│       ├── plan.md
│       ├── ralph.md
│       ├── team.md
│       ├── verify.md
│       ├── todo.md               # NEW
│       ├── research.md           # NEW
│       ├── debug.md              # NEW
│       ├── review.md             # NEW
│       ├── handoff.md            # NEW
│       ├── settings.md           # NEW
│       ├── graphify.md           # NEW
│       ├── create-prompt.md      # NEW
│       └── run-prompt.md         # NEW
├── src/
│   ├── cli/
│   │   ├── index.ts
│   │   ├── installer.ts
│   │   ├── agents.ts
│   │   └── sdk.ts                # NEW
│   ├── sdk/                      # NEW
│   │   ├── index.ts
│   │   ├── query.ts
│   │   ├── state.ts
│   │   └── types.ts
│   ├── skills/
│   │   ├── [27 existing skills]
│   │   ├── todo-manager/         # NEW
│   │   ├── nyquist/              # NEW
│   │   └── ui-designer/          # NEW
│   ├── agents/                   # NEW
│   │   ├── planner.md
│   │   ├── executor.md
│   │   ├── verifier.md
│   │   └── [8+ total]
│   ├── templates/                # NEW
│   │   ├── PLAN.md.ejs
│   │   ├── ROADMAP.md.ejs
│   │   └── [10+ total]
│   └── hooks/
│       ├── [4 existing]
│       ├── context-monitor.js    # NEW
│       ├── prompt-guard.js       # NEW
│       └── [6+ total]
├── docs/
│   ├── USER-GUIDE.md             # NEW (comprehensive)
│   ├── COMMANDS.md               # NEW
│   ├── AGENTS.md                 # NEW
│   └── MIGRATION.md              # NEW
└── plans/
    ├── iteration-1.md
    ├── iteration-2.md
    ├── iteration-3.md
    └── iteration-4.md            # NEW (this plan)
```

---

## Conclusion

**oh-my-qwen** has a solid foundation with 27 Oracle skills and the omq workflow layer. By absorbing the best patterns from **taches-cc-resources** (meta-prompting, todo management, hierarchical planning) and **get-shit-done** (SDK, hooks, Nyquist validation, agent specialization), we can create a **best-of-breed** AI workflow system.

**Key Insight:** Don't just copy features—adapt them to the oh-my-qwen philosophy:
- Oracle skills first
- State machine persistence
- Multi-agent profiles
- 18-agent support

The enhancement plan above provides a **structured, phased approach** to close the gaps while maintaining the unique value proposition of oh-my-qwen.
