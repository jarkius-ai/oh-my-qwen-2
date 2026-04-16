---
installer: oh-my-qwen v1.0.0
origin: oh-my-qwen — Qwen Code workflow layer
name: quarantine
description: '[core] v1.0.0 G-SKLL | Quarantine gate for skill updates. Cell doesn't eat blindly. Fetch, diff, review, approve, then blend. Use when user says "quarantine", "blend", "sync review", "check updates", or wants to review skill changes before applying them.'
argument-hint: "[--fetch | --review | --approve <skill...> | --reject <skill...> | --blend | --status | --purge]"
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
---

# /quarantine — The Cell Gate

> "Cell doesn't eat blindly. The tail digests first."

Fetch skill updates from upstream, review changes, approve selectively, blend only what's safe.

## Architecture

```
~/.omq/quarantine/
├── upstream/        ← fetched raw updates from source
├── pending/         ← skills awaiting review
├── approved/        ← skills cleared for blending
└── rejected/        ← skills discarded (with reason)
```

## Commands

| Command | Purpose |
|---------|---------|
| `/quarantine --fetch` | Pull updates from upstream sources |
| `/quarantine --review` | Show diffs and analysis of pending updates |
| `/quarantine --approve <skill>` | Clear a skill for blending |
| `/quarantine --reject <skill>` | Discard a skill (with reason) |
| `/quarantine --blend` | Blend all approved skills into ~/.qwen/skills/ |
| `/quarantine --status` | Show quarantine state |
| `/quarantine --purge` | Clear entire quarantine |

## Process

### 1. Fetch — Pull updates from upstream

```bash
QUARANTINE="$HOME/.omq/quarantine"
UPSTREAM="$HOME/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli/src/skills"
INSTALLED="$HOME/.qwen/skills"

mkdir -p "$QUARANTINE"/{upstream,pending,approved,rejected}

# For each upstream skill, check if newer than installed
for skill_dir in "$UPSTREAM"/*/; do
  skill_name=$(basename "$skill_dir")
  upstream_file="$skill_dir/SKILL.md"
  installed_file="$INSTALLED/$skill_name/SKILL.md"

  if [ ! -f "$installed_file" ]; then
    # New skill — always pending review
    cp -r "$skill_dir" "$QUARANTINE/pending/"
    echo "NEW" > "$QUARANTINE/pending/$skill_name/.status"
  elif [ "$upstream_file" -nt "$installed_file" ]; then
    # Existing skill changed — diff needed
    cp -r "$skill_dir" "$QUARANTINE/pending/"
    # Generate diff for review
    diff "$installed_file" "$upstream_file" > "$QUARANTINE/pending/$skill_name/SKILL.diff" 2>/dev/null
    echo "UPDATED" > "$QUARANTINE/pending/$skill_name/.status"
  fi
done
```

### 2. Review — Show what's pending

For each pending skill, show:

```
🔍 QUARANTINE REVIEW
═══════════════════════════

Skill: recap (UPDATED)
Status: Changes detected
Changes: +3 lines, -1 lines
Diff summary:
  Line 12: updated description wording
  Line 45: added new tool reference

Verdict: [ ] Safe   [ ] Review needed   [ ] Breaking change

---

Skill: trace (NEW)
Status: Not currently installed
Description: Deep code search across git history
Size: 389 lines

Verdict: [ ] Install   [ ] Skip
```

### 3. Approve / Reject

```bash
# Move approved skills
mv "$QUARANTINE/pending/$skill" "$QUARANTINE/approved/"
echo "approved $(date +%Y-%m-%d\ %H:%M)" >> "$QUARANTINE/approved/$skill/.status"

# Move rejected skills
mv "$QUARANTINE/pending/$skill" "$QUARANTINE/rejected/"
echo "rejected $(date +%Y-%m-%d\ %H:%M) — $reason" >> "$QUARANTINE/rejected/$skill/.status"
```

### 4. Blend — Apply only approved skills

```bash
for skill in "$QUARANTINE/approved"/*/; do
  skill_name=$(basename "$skill")
  dest="$INSTALLED/$skill_name"

  if [ -d "$dest" ]; then
    # Update existing: merge changes carefully
    # NEVER overwrite our custom omq_* function references
    cp -r "$skill"/* "$dest/"
    echo "✓ Blended: $skill_name (update)"
  else
    # New skill: install fresh
    cp -r "$skill" "$dest"
    echo "✓ Blended: $skill_name (new)"
  fi
done
```

## Safety Rules

1. **NEVER overwrite installed skills blindly** — always quarantine first
2. **Protect omq_* functions** — if upstream uses arra_*, reject or rewrite
3. **Reject on breaking API changes** — if a skill's tool list or command format changes significantly, flag for manual review
4. **New skills require full review** — never auto-accept new skills
5. **Track provenance** — every blended skill records its source and date
6. **Rejection log** — record WHY skills were rejected (future reference)

## Blend Guard Script

```bash
#!/bin/bash
# quarantine-blend.sh — Safe merge with omq_* protection
QUARANTINE="$HOME/.omq/quarantine/approved"
INSTALLED="$HOME/.qwen/skills"

for skill in "$QUARANTINE"/*/; do
  [ -d "$skill" ] || continue
  skill_name=$(basename "$skill")

  if [ -f "$skill/SKILL.md" ]; then
    # Check for arra_* references (should be omq_* in our codebase)
    if grep -q "arra_" "$skill/SKILL.md" 2>/dev/null; then
      echo "⚠️  $skill_name contains arra_* references — skipping, needs rewrite"
      mv "$skill" "$HOME/.omq/quarantine/rejected/"
      echo "rejected — contains arra_* functions (not omq_*)" >> "$HOME/.omq/quarantine/rejected/$skill_name/.status"
      continue
    fi
  fi

  cp -r "$skill" "$INSTALLED/$skill_name"
  echo "✓ Blended: $skill_name"
done
```

## Upstream Sources

| Source | Path | Update method |
|--------|------|---------------|
| arra CLI (local ghq clone) | `~/ghq/.../arra-oracle-skills-cli/src/skills/` | git pull + diff check |
| oh-my-qwen repo | `src/skills/` in this repo | git pull |
| External oracle repos | GitHub URL | git clone + copy |

Configure sources in `~/.omq/quarantine/sources.json`:

```json
{
  "sources": [
    {
      "name": "arra-upstream",
      "path": "~/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli/src/skills/",
      "type": "local"
    },
    {
      "name": "oh-my-qwen",
      "path": "~/workspace/lab/oh-my-qwen/src/skills/",
      "type": "local"
    }
  ]
}
```

## See also
- `/omq:plan` — plan the quarantine review
- `/omq:ralph` — execute the blend after review
- `/omq:verify` — verify blended skills work correctly
