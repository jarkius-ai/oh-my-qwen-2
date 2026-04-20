---
name: digest
description: '[core] Digestion engine — break down absorbed skills into reusable patterns. Lysosome breaks complex molecules into simple nutrients. Use when user says "digest", "analyze patterns", "extract patterns", or wants to understand skill internals.'
argument-hint: "[--analyze <skill> | --patterns | --extract <pattern-type> | --catalog]"
---

# /digest — The Lysosome

> "Absorption without digestion is poisoning."

Break down absorbed skills into reusable patterns, extract best practices, create pattern catalog.

## Architecture

```
~/.omq/digest/
├── analyzed/        ← detailed skill analysis
├── patterns/        ← extracted reusable patterns
├── catalog/         ← organized pattern catalog
└── nutrients/       ← ready-to-use code snippets
```

## Commands

| Command | Purpose |
|---------|---------|
| `/digest --analyze <skill>` | Deep analysis of a skill |
| `/digest --patterns` | List all extracted patterns |
| `/digest --extract <type>` | Extract specific pattern type |
| `/digest --catalog` | Show pattern catalog |
| `/digest --nutrients` | Show reusable snippets |

## Pattern Types

| Type | Description | Example |
|------|-------------|---------|
| `structure` | File/folder organization | skills/, scripts/, hooks/ |
| `workflow` | Step-by-step processes | fetch → digest → adapt → integrate |
| `interaction` | User-AI interaction patterns | clarify → design → execute → verify |
| `code` | Reusable code snippets | Bun Shell wrappers, path resolution |
| `prompt` | Prompt templates | subagent prompts, role definitions |

## Process

### 1. Analyze — Deep Skill Dissection

```bash
analyze_skill() {
  local skill_name="$1"
  local skill_dir="$HOME/.qwen/skills/$skill_name"
  local output="$OMQ_ROOT/digest/analyzed/$skill_name/analysis.json"
  
  mkdir -p "$(dirname $output)"
  
  # Structure analysis
  local file_count=$(find "$skill_dir" -type f | wc -l)
  local dir_count=$(find "$skill_dir" -type d | wc -l)
  local script_count=$(find "$skill_dir/scripts" -name "*.ts" -o -name "*.py" 2>/dev/null | wc -l)
  
  # Content analysis
  local total_lines=$(find "$skill_dir" -name "*.md" -exec cat {} \; | wc -l)
  local code_lines=$(find "$skill_dir/scripts" \( -name "*.ts" -o -name "*.py" \) -exec cat {} \; 2>/dev/null | wc -l)
  
  # Complexity metrics
  local cyclomatic=$(estimate_complexity "$skill_dir")
  
  # Dependencies
  local deps=$(extract_dependencies "$skill_dir")
  
  # Hooks
  local hooks="[]"
  [ -f "$skill_dir/hooks/hooks.json" ] && hooks=$(cat "$skill_dir/hooks/hooks.json")
  
  # Write analysis
  cat > "$output" <<EOF
{
  "skill": "$skill_name",
  "analyzed_at": "$(date -Iseconds)",
  "structure": {
    "files": $file_count,
    "directories": $dir_count,
    "scripts": $script_count
  },
  "content": {
    "markdown_lines": $total_lines,
    "code_lines": $code_lines
  },
  "complexity": {
    "cyclomatic": $cyclomatic,
    "rating": "$(rate_complexity $cyclomatic)"
  },
  "dependencies": $deps,
  "hooks": $hooks
}
EOF
  
  echo "ANALYZED:$skill_name" >> "$OMQ_ROOT/digest/log.txt"
}
```

### 2. Extract Patterns — Identify Reusable Elements

```bash
extract_patterns() {
  local skill_name="$1"
  local analysis_file="$OMQ_ROOT/digest/analyzed/$skill_name/analysis.json"
  local patterns_dir="$OMQ_ROOT/digest/patterns"
  
  if [ ! -f "$analysis_file" ]; then
    echo "Run /digest --analyze $skill_name first"
    return 1
  fi
  
  # Extract structure pattern
  extract_structure_pattern() {
    local skill_dir="$HOME/.qwen/skills/$skill_name"
    local pattern_file="$patterns_dir/structure/$skill_name.json"
    
    mkdir -p "$(dirname $pattern_file)"
    
    # Map directory structure
    local structure=$(find "$skill_dir" -type f | sed "s|$skill_dir/||" | sort)
    
    cat > "$pattern_file" <<EOF
{
  "pattern_type": "structure",
  "source": "$skill_name",
  "extracted_at": "$(date -Iseconds)",
  "template": $(echo "$structure" | jq -R . | jq -s .)
}
EOF
  }
  
  # Extract workflow pattern
  extract_workflow_pattern() {
    local skill_md="$HOME/.qwen/skills/$skill_name/SKILL.md"
    local pattern_file="$patterns_dir/workflow/$skill_name.json"
    
    mkdir -p "$(dirname $pattern_file)"
    
    # Extract step headers
    local steps=$(grep -E "^## Step [0-9]+:" "$skill_md" | sed 's/## Step //' | sed 's/:.*//')
    
    cat > "$pattern_file" <<EOF
{
  "pattern_type": "workflow",
  "source": "$skill_name",
  "extracted_at": "$(date -Iseconds)",
  "steps": $(echo "$steps" | jq -R . | jq -s .)
}
EOF
  }
  
  # Extract code patterns
  extract_code_patterns() {
    local scripts_dir="$HOME/.qwen/skills/$skill_name/scripts"
    local pattern_file="$patterns_dir/code/$skill_name.json"
    
    mkdir -p "$(dirname $pattern_file)"
    
    # Find common patterns
    local imports=$(grep -h "^import" "$scripts_dir"/*.ts 2>/dev/null | sort -u)
    local functions=$(grep -h "^export async function\|^export function\|^async function\|^function" "$scripts_dir"/*.ts 2>/dev/null | sed 's/{.*//' | sort -u)
    
    cat > "$pattern_file" <<EOF
{
  "pattern_type": "code",
  "source": "$skill_name",
  "extracted_at": "$(date -Iseconds)",
  "imports": $(echo "$imports" | jq -R . | jq -s .),
  "functions": $(echo "$functions" | jq -R . | jq -s .)
}
EOF
  }
  
  extract_structure_pattern
  extract_workflow_pattern
  extract_code_patterns
  
  echo "EXTRACTED:$skill_name:all" >> "$OMQ_ROOT/digest/log.txt"
}
```

### 3. Catalog — Organize Patterns for Reuse

```bash
build_catalog() {
  local catalog_dir="$OMQ_ROOT/digest/catalog"
  local patterns_dir="$OMQ_ROOT/digest/patterns"
  
  mkdir -p "$catalog_dir"
  
  # Create index by pattern type
  for type in structure workflow code interaction prompt; do
    local type_dir="$patterns_dir/$type"
    [ ! -d "$type_dir" ] && continue
    
    local index_file="$catalog_dir/${type}_index.json"
    local patterns=$(ls "$type_dir"/*.json 2>/dev/null | xargs -I{} basename {} .json)
    
    cat > "$index_file" <<EOF
{
  "pattern_type": "$type",
  "updated_at": "$(date -Iseconds)",
  "count": $(echo "$patterns" | wc -w),
  "patterns": $(echo "$patterns" | jq -R . | jq -s .)
}
EOF
  done
  
  # Create master catalog
  cat > "$catalog_dir/master.json" <<EOF
{
  "generated_at": "$(date -Iseconds)",
  "types": ["structure", "workflow", "code", "interaction", "prompt"],
  "description": "Reusable patterns extracted from oh-my-qwen skills"
}
EOF
  
  echo "CATALOG_BUILT" >> "$OMQ_ROOT/digest/log.txt"
}
```

### 4. Nutrients — Ready-to-Use Snippets

```bash
extract_nutrients() {
  local nutrients_dir="$OMQ_ROOT/digest/nutrients"
  mkdir -p "$nutrients_dir"
  
  # Extract common utilities
  extract_utility() {
    local name="$1"
    local source_file="$2"
    local pattern="$3"
    
    grep -A 20 "$pattern" "$source_file" > "$nutrients_dir/$name.ts"
  }
  
  # Common patterns to extract
  extract_utility "path_resolver" "$HOME/.qwen/skills/project/scripts/utils.ts" "export function getRoot"
  extract_utility "bun_shell_wrapper" "$HOME/.qwen/skills/.template/scripts/main.ts" "import { \\$ }"
  extract_utility "ghq_helper" "$HOME/.qwen/skills/project/scripts/learn.ts" "ghq get"
  
  echo "NUTRIENTS_EXTRACTED" >> "$OMQ_ROOT/digest/log.txt"
}
```

## Status Display

```markdown
## 🧪 Digestion State

**Skills Analyzed**: [count]
**Patterns Extracted**: [count]
**Pattern Types**: structure, workflow, code, interaction, prompt
**Nutrients Available**: [count]

### Pattern Catalog

| Type | Count | Latest |
|------|-------|--------|
| structure | [N] | [skill] |
| workflow | [N] | [skill] |
| code | [N] | [skill] |
| interaction | [N] | [skill] |
| prompt | [N] | [skill] |

### Recent Activity

- [timestamp] EXTRACTED: [skill]:[pattern-type]
- [timestamp] ANALYZED: [skill]
```

## Usage Examples

```bash
# Analyze a specific skill
/digest --analyze learn

# Extract all patterns from analyzed skill
/digest --extract structure learn
/digest --extract workflow learn
/digest --extract code learn

# List all patterns
/digest --patterns

# Build/rebuild catalog
/digest --catalog

# Get reusable snippets
/digest --nutrients
```

## Integration with Absorb

`/digest` complements `/absorb`:
- `/absorb` fetches and adapts external skills
- `/digest` analyzes and extracts patterns from any skill

Together they form the complete metabolism:
```
External Skills → /absorb (membrane) → Adapted Skills
Adapted Skills → /digest (lysosome) → Patterns + Nutrients
Patterns → /quarantine (gate) → Approved for integration
```

---

ARGUMENTS: $ARGUMENTS
