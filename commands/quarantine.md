---
description: v1.0.0 omq:quarantine — The Cell Gate. Fetch skill updates from upstream, review changes, approve selectively, blend only what's safe. Cell doesn't eat blindly.
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - run_shell_command
---

# /omq:quarantine

The quarantine gate — fetch, review, approve, blend. Cell doesn't eat blindly.

## Input

If `{{args}}` is empty, show status.
If `{{args}}` contains a flag, execute the corresponding action.

## Architecture

```
~/.omq/quarantine/
├── pending/    ← fetched updates, awaiting review
├── approved/   ← cleared for blending
└── rejected/   ← discarded (with reason log)
```

## Commands

| Flag | Action |
|------|--------|
| `--fetch` | Pull updates from upstream (arra CLI + oh-my-qwen) |
| `--review` | Show diffs and analysis of pending updates |
| `--approve <skill>` | Clear a skill for blending |
| `--reject <skill> "reason"` | Discard a skill with reason |
| `--blend` | Blend all approved skills (with safety checks) |
| `--status` | Show current quarantine state |
| `--purge` | Clear entire quarantine |

## Process

1. **Parse `{{args}}`** for the requested action
2. **Execute the corresponding script** from `src/skills/quarantine/scripts/`:
   - `quarantine-fetch.sh` for `--fetch`
   - `quarantine-blend.sh` for `--blend`
   - Inline bash for `--review`, `--approve`, `--reject`, `--status`, `--purge`
3. **Report results**

## Safety Rules

1. **NEVER overwrite installed skills blindly** — always quarantine first
2. **Protect omq_* functions** — if upstream uses arra_*, reject or rewrite
3. **Reject on breaking API changes** — flag for manual review
4. **New skills require full review** — never auto-accept new skills
5. **Track provenance** — every blended skill records source and date
6. **Rejection log** — record WHY skills were rejected

## See also
- `/omq` — workflow overview
- `/omq:verify` — verify blended skills work correctly
