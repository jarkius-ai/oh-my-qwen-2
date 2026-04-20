---
name: absorb
description: '[core] Absorption engine — fetch, digest, and adapt external skills/plugins. Cell absorbs nutrients through membrane, digests in lysosome, integrates into cytoplasm. Use when user says "absorb", "import skill", "fetch plugin", "sync external", or wants to integrate skills from other sources.'
argument-hint: "[--fetch <source> | --digest | --adapt <skill> | --integrate | --status]"
---

# /absorb — The Cell Membrane

> "Cell absorbs selectively. Membrane filters, lysosome digests, cytoplasm integrates."

Fetch external skills/plugins, digest their patterns, adapt to local context, integrate safely.

## Architecture

```
~/.omq/absorb/
├── sources/         ← registered external sources (URLs, paths)
├── fetched/         ← raw fetched content (immutable)
├── digesting/       ← skills being analyzed
├── adapted/         ← skills adapted to local context
└── integrated/      ← successfully integrated skills
```

## Commands

| Command | Purpose |
|---------|---------|
| `/absorb --fetch <source>` | Fetch skills from external source |
| `/absorb --digest` | Analyze fetched skills for patterns |
| `/absorb --adapt <skill>` | Adapt skill to local context |
| `/absorb --integrate` | Integrate adapted skills into active set |
| `/absorb --status` | Show absorption state |
| `/absorb --sources` | List/manage registered sources |

## Sources

Registered external sources for skill absorption:

| Type | Example | Purpose |
|------|---------|---------|
| GitHub repo | `Soul-Brews-Studio/arra-oracle-skills-cli` | Original oracle skills |
| Local path | `~/projects/my-skills` | Local development |
| URL | `https://example.com/skills.tar.gz` | Remote archive |
| Plugin registry | `npm:@oh-my-qwen/plugin-*` | Published plugins |

## Process

### 1. Fetch — Pull from External Source

```bash
ABSORB="$HOME/.omq/absorb"
FETCHED="$ABSORB/fetched"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Register source if new
register_source() {
  local source="$1"
  local type="$2"  # github|local|url|npm
  echo "$type:$source" >> "$ABSORB/sources/registered.txt"
}

# Fetch from GitHub
fetch_github() {
  local repo="$1"
  local dest="$FETCHED/$TIMESTAMP/$repo"
  mkdir -p "$dest"
  ghq get "$repo"
  cp -r "$(ghq root)/github.com/$repo"/* "$dest/"
  echo "FETCHED:$TIMESTAMP:$repo" >> "$ABSORB/log.txt"
}

# Fetch from local path
fetch_local() {
  local src="$1"
  local dest="$FETCHED/$TIMESTAMP/$(basename $src)"
  mkdir -p "$dest"
  cp -r "$src"/* "$dest/"
  echo "FETCHED:$TIMESTAMP:local:$(basename $src)" >> "$ABSORB/log.txt"
}

# Fetch from URL
fetch_url() {
  local url="$1"
  local dest="$FETCHED/$TIMESTAMP/url"
  mkdir -p "$dest"
  curl -L "$url" | tar -xz -C "$dest"
  echo "FETCHED:$TIMESTAMP:url:$url" >> "$ABSORB/log.txt"
}
```

### 2. Digest — Analyze Skill Patterns

For each fetched skill, extract:

```bash
digest_skill() {
  local skill_dir="$1"
  local skill_name=$(basename "$skill_dir")
  local digest_file="$ABSORB/digesting/$skill_name/digest.json"
  
  mkdir -p "$(dirname $digest_file)"
  
  # Extract frontmatter metadata
  local name=$(grep "^name:" "$skill_dir/SKILL.md" | cut -d: -f2 | tr -d ' ')
  local description=$(grep "^description:" "$skill_dir/SKILL.md" | cut -d: -f2-)
  local argument_hint=$(grep "^argument-hint:" "$skill_dir/SKILL.md" | cut -d: -f2-)
  
  # Count scripts
  local script_count=$(find "$skill_dir/scripts" -name "*.ts" -o -name "*.py" 2>/dev/null | wc -l)
  
  # Detect dependencies
  local deps=$(grep -h "^require\|^import" "$skill_dir/scripts/"* 2>/dev/null | sort -u)
  
  # Detect hooks
  local has_hooks="false"
  [ -f "$skill_dir/hooks/hooks.json" ] && has_hooks="true"
  
  # Complexity score (simple heuristic)
  local line_count=$(wc -l < "$skill_dir/SKILL.md")
  local complexity="low"
  [ $line_count -gt 200 ] && complexity="medium"
  [ $line_count -gt 500 ] && complexity="high"
  
  # Write digest
  cat > "$digest_file" <<EOF
{
  "name": "$name",
  "description": "$description",
  "argument_hint": "$argument_hint",
  "script_count": $script_count,
  "has_hooks": $has_hooks,
  "complexity": "$complexity",
  "line_count": $line_count,
  "dependencies": $(echo "$deps" | jq -R . | jq -s .),
  "fetched_at": "$(date -Iseconds)",
  "source": "$(cat $skill_dir/.source 2>/dev/null || echo 'unknown')"
}
EOF
  
  echo "DIGESTED:$skill_name:$complexity" >> "$ABSORB/log.txt"
}
```

### 3. Adapt — Contextualize for Local Environment

Adaptation transforms generic skills to work in your specific context:

```bash
adapt_skill() {
  local skill_name="$1"
  local digest_file="$ABSORB/digesting/$skill_name/digest.json"
  local adapted_dir="$ABSORB/adapted/$skill_name"
  local fetched_dir="$ABSORB/fetched/**/$skill_name"
  
  mkdir -p "$adapted_dir"
  
  # Copy base files
  cp -r "$fetched_dir"/* "$adapted_dir/"
  
  # Inject local configuration
  inject_config() {
    local file="$1"
    # Replace placeholders with local values
    sed -i.bak \
      -e "s|\${OMQ_ROOT}|$HOME/.omq|g" \
      -e "s|\${QWEN_SKILLS}|$HOME/.qwen/skills|g" \
      -e "s|\${CLAUDE_PROJECTS}|$HOME/.claude/projects|g" \
      -e "s|\${GHQ_ROOT}|$(ghq root)|g" \
      "$file"
    rm -f "$file.bak"
  }
  
  # Adapt all scripts
  find "$adapted_dir/scripts" -type f \( -name "*.ts" -o -name "*.py" -o -name "*.sh" \) | while read script; do
    inject_config "$script"
  done
  
  # Add adaptation metadata
  cat >> "$adapted_dir/ADAPTATION.md" <<EOF
# Adaptation Log

**Skill**: $skill_name
**Adapted At**: $(date -Iseconds)
**Source**: $(jq -r '.source' "$digest_file")

## Changes Made

- Replaced \${OMQ_ROOT} with $HOME/.omq
- Replaced \${QWEN_SKILLS} with $HOME/.qwen/skills
- Replaced \${CLAUDE_PROJECTS} with $HOME/.claude/projects
- Replaced \${GHQ_ROOT} with $(ghq root)

## Compatibility Check

- [ ] Scripts executable
- [ ] Dependencies available
- [ ] Hooks compatible
- [ ] No breaking changes

EOF
  
  echo "ADAPTED:$skill_name" >> "$ABSORB/log.txt"
}
```

### 4. Integrate — Safe Merge into Active Set

```bash
integrate_skills() {
  local target_dir="$HOME/.qwen/skills"
  local backup_dir="$HOME/.omq/backups/$(date +%Y%m%d_%H%M%S)"
  
  mkdir -p "$backup_dir"
  
  # For each adapted skill
  for skill_dir in "$ABSORB/adapted"/*/; do
    local skill_name=$(basename "$skill_dir")
    
    # Backup existing if present
    if [ -d "$target_dir/$skill_name" ]; then
      cp -r "$target_dir/$skill_name" "$backup_dir/"
    fi
    
    # Run validation tests
    if ! validate_skill "$skill_dir"; then
      echo "VALIDATION_FAILED:$skill_name" >> "$ABSORB/log.txt"
      continue
    fi
    
    # Install
    cp -r "$skill_dir"/* "$target_dir/$skill_name/"
    
    # Mark as integrated
    mv "$ABSORB/adapted/$skill_name" "$ABSORB/integrated/$skill_name"
    echo "INTEGRATED:$skill_name" >> "$ABSORB/log.txt"
  done
  
  echo "Backup: $backup_dir"
}

validate_skill() {
  local skill_dir="$1"
  local skill_name=$(basename "$skill_dir")
  
  # Check required files
  [ ! -f "$skill_dir/SKILL.md" ] && return 1
  
  # Check frontmatter
  grep -q "^name:" "$skill_dir/SKILL.md" || return 1
  grep -q "^description:" "$skill_dir/SKILL.md" || return 1
  
  # Check scripts compile (if TypeScript)
  if [ -f "$skill_dir/scripts/main.ts" ]; then
    bun build "$skill_dir/scripts/main.ts" --outdir=/tmp 2>/dev/null || return 1
  fi
  
  return 0
}
```

## Status Display

```markdown
## 🧬 Absorption State

**Sources Registered**: [count]
**Skills Fetched**: [count]
**Skills Digesting**: [count]
**Skills Adapted**: [count]
**Skills Integrated**: [count]

### Pending Integration

| Skill | Source | Complexity | Status |
|-------|--------|------------|--------|
| [name] | [repo] | [low/med/high] | adapted |

### Recent Activity

- [timestamp] INTEGRATED: [skill]
- [timestamp] ADAPTED: [skill]
- [timestamp] DIGESTED: [skill]
- [timestamp] FETCHED: [source]
```

## Trace Connection

After integration, log to Oracle:

```
omq_trace({
  pattern: "Absorbed [SKILL] from [SOURCE]: [key features]",
  concepts: ["absorb", "skill-import", relevant-tags],
  source: "absorb: SOURCE"
})
```

## Quarantine Integration

`/absorb` feeds into `/quarantine`:
- Fetched skills → quarantine pending
- After review/approval → adapt
- After adaptation → integrate

```bash
# Link to quarantine
ln -sf "$ABSORB/adapted"/* "$HOME/.omq/quarantine/pending/"
```

## Plugin Adaptation

For plugins with hooks:

```bash
adapt_plugin_hooks() {
  local skill_name="$1"
  local hooks_file="$ABSORB/adapted/$skill_name/hooks/hooks.json"
  
  if [ -f "$hooks_file" ]; then
    # Read hook definitions
    local hooks=$(jq -r '.hooks[]' "$hooks_file")
    
    # Check compatibility with local agent
    for hook in $hooks; do
      local event=$(echo "$hook" | jq -r '.event')
      local script=$(echo "$hook" | jq -r '.script')
      
      # Verify script exists
      if [ ! -f "$ABSORB/adapted/$skill_name/$script" ]; then
        echo "MISSING_HOOK_SCRIPT:$skill_name:$script" >> "$ABSORB/log.txt"
        return 1
      fi
      
      # Adapt shebangs
      sed -i.bak 's|^#!/usr/bin/env.*$|#!/usr/bin/env bun|' "$ABSORB/adapted/$skill_name/$script"
      rm -f "$ABSORB/adapted/$skill_name/$script.bak"
    done
    
    echo "HOOKS_ADAPTED:$skill_name" >> "$ABSORB/log.txt"
  fi
}
```

## Usage Examples

```bash
# Fetch from GitHub
/absorb --fetch Soul-Brews-Studio/arra-oracle-skills-cli

# Fetch from local path
/absorb --fetch ~/projects/custom-skills

# Digest all fetched skills
/absorb --digest

# Adapt a specific skill
/absorb --adapt trace

# Integrate all adapted skills
/absorb --integrate

# Check status
/absorb --status
```

---

ARGUMENTS: $ARGUMENTS
