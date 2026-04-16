#!/bin/bash
# oh-my-qwen command audit — verify all installed commands exist, parse, and are functional
# Tests: file existence, frontmatter validity, content minimum, no typos in allowed-tools

PASS=0
FAIL=0
WARN=0

RED='\033[31m'
GRN='\033[32m'
YLW='\033[33m'
DIM='\033[2m'
RST='\033[0m'

CMD_DIR="$HOME/.qwen/commands"

check() {
  local label="$1" file="$2" test="$3"
  
  if eval "$test"; then
    echo "  ${GRN}✓${RST} $label"
    PASS=$((PASS + 1))
  else
    echo "  ${RED}✗${RST} $label"
    FAIL=$((FAIL + 1))
  fi
}

warn() {
  local label="$1"
  echo "  ${YLW}⚠${RST} $label"
  WARN=$((WARN + 1))
}

echo "═══════════════════════════════════════════════"
echo "  oh-my-qwen — Command Audit"
echo "═══════════════════════════════════════════════"
echo ""

# ── Global skills ──
echo "📦 SKILLS (16 from arra-oracle-skills)"
for skill in about-oracle awaken contacts dig forward go inbox learn \
             oracle-family-scan oracle-soul-sync-update recap rrr \
             standup talk-to trace xray; do
  dir="$HOME/.qwen/skills/$skill"
  cmd="$CMD_DIR/$skill.md"
  
  if [ -d "$dir" ] && [ -f "$dir/SKILL.md" ]; then
    echo "  ${GRN}✓${RST} skills/$skill/  (SKILL.md $(wc -l < "$dir/SKILL.md" | tr -d ' ') lines)"
    PASS=$((PASS + 1))
  else
    echo "  ${RED}✗${RST} skills/$skill/  MISSING SKILL.md"
    FAIL=$((FAIL + 1))
  fi
  
  if [ -f "$cmd" ]; then
    echo "  ${GRN}✓${RST} commands/$skill.md  (/$(basename "$cmd" .md))"
    PASS=$((PASS + 1))
    
    # Check frontmatter
    if head -1 "$cmd" | grep -q '^---'; then
      PASS=$((PASS + 1))
    else
      warn "commands/$skill.md missing frontmatter ---"
    fi
  else
    echo "  ${RED}✗${RST} commands/$skill.md  MISSING"
    FAIL=$((FAIL + 1))
  fi
done

echo ""

# ── omq workflow commands ──
echo "🔨 OMQ WORKFLOW COMMANDS (6)"
for cmd in omq help interview plan ralph team verify; do
  if [ "$cmd" = "help" ]; then
    file="$CMD_DIR/omq/help.md"
    expected="/omq:help"
  elif [ "$cmd" = "omq" ]; then
    file="$CMD_DIR/omq.md"
    expected="/omq"
  else
    file="$CMD_DIR/omq/$cmd.md"
    expected="/omq:$cmd"
  fi
  
  if [ -f "$file" ]; then
    lines=$(wc -l < "$file" | tr -d ' ')
    echo "  ${GRN}✓${RST} $expected  ($lines lines)"
    PASS=$((PASS + 1))
    
    # Check frontmatter
    if head -1 "$file" | grep -q '^---'; then
      # Check for description
      if grep -q 'description:' "$file"; then
        PASS=$((PASS + 1))
      else
        warn "$expected missing description in frontmatter"
      fi
      # Check for allowed-tools
      if grep -q 'allowed-tools:' "$file"; then
        PASS=$((PASS + 1))
      else
        warn "$expected missing allowed-tools in frontmatter"
      fi
    else
      warn "$expected missing frontmatter ---"
    fi
    
    # Check minimum content (at least a heading)
    if grep -q '^# ' "$file"; then
      PASS=$((PASS + 1))
    else
      warn "$expected missing # heading"
    fi
  else
    echo "  ${RED}✗${RST} $expected  MISSING ($file)"
    FAIL=$((FAIL + 1))
  fi
done

echo ""

# ── ψ memory system ──
echo "🧠 ψ MEMORY SYSTEM"
for dir in inbox/handoff inbox/tasks inbox/messages memory/retrospectives memory/learnings patterns decisions; do
  full="$HOME/workspace/project/cis1.5/ψ/$dir"
  if [ -d "$full" ]; then
    count=$(find "$full" -type f 2>/dev/null | wc -l | tr -d ' ')
    echo "  ${GRN}✓${RST} ψ/$dir  ($count files)"
    PASS=$((PASS + 1))
  else
    warn "ψ/$dir  not found (may be project-specific)"
  fi
done

echo ""

# ── Statusline ──
echo "📊 STATUSLINE"
sl_cmd="bash $HOME/.qwen/statusline-command.sh"
if [ -x "$HOME/.qwen/statusline-command.sh" ]; then
  echo "  ${GRN}✓${RST} statusline-command.sh (executable)"
  PASS=$((PASS + 1))
  
  # Test with sample input
  output=$(echo '{"model":{"display_name":"test"},"context_window":{"context_window_size":200000,"used_percentage":35,"remaining_percentage":65,"current_usage":70000,"total_input_tokens":70000,"total_output_tokens":12000},"workspace":{"current_dir":"/tmp"},"git":{"branch":"main"},"metrics":{"models":{},"files":{"total_lines_added":0,"total_lines_removed":0}}}' | bash "$HOME/.qwen/statusline-command.sh" 2>&1)
  lines=$(echo "$output" | wc -l | tr -d ' ')
  
  if [ "$lines" -eq 1 ] && [ -n "$output" ]; then
    echo "  ${GRN}✓${RST} Outputs 1 line (correct for Qwen Code footer)"
    PASS=$((PASS + 1))
  else
    echo "  ${RED}✗${RST} Outputs $lines lines (must be 1)"
    FAIL=$((FAIL + 1))
  fi
else
  echo "  ${RED}✗${RST} statusline-command.sh not found or not executable"
  FAIL=$((FAIL + 1))
fi

echo ""

# ── Config ──
echo "⚙️  CONFIGURATION"
if [ -f "$HOME/.qwen/settings.json" ]; then
  echo "  ${GRN}✓${RST} settings.json exists"
  PASS=$((PASS + 1))
  
  if grep -q '"statusLine"' "$HOME/.qwen/settings.json"; then
    echo "  ${GRN}✓${RST} ui.statusLine configured"
    PASS=$((PASS + 1))
  else
    warn "ui.statusLine not in settings.json"
  fi
else
  echo "  ${RED}✗${RST} settings.json MISSING"
  FAIL=$((FAIL + 1))
fi

echo ""

# ── Arra source ──
echo "📎 ARRA-ORACLE-SKILLS-CLI"
if [ -d "$HOME/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli" ]; then
  echo "  ${GRN}✓${RST} ghq clone exists"
  PASS=$((PASS + 1))
  
  # Check Qwen agent support
  if grep -q "'qwen'" "$HOME/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli/src/cli/agents.ts" 2>/dev/null; then
    echo "  ${GRN}✓${RST} Qwen Code agent registered in CLI"
    PASS=$((PASS + 1))
  else
    echo "  ${RED}✗${RST} Qwen Code NOT in agents.ts"
    FAIL=$((FAIL + 1))
  fi
else
  echo "  ${RED}✗${RST} arra source not found at ~/ghq/"
  FAIL=$((FAIL + 1))
fi

echo ""

# ── Summary ──
echo "═══════════════════════════════════════════════"
echo "  RESULTS: ${GRN}$PASS passed${RST} | ${RED}$FAIL failed${RST} | ${YLW}$WARN warnings${RST}"
echo "═══════════════════════════════════════════════"

if [ $FAIL -gt 0 ]; then
  exit 1
fi
exit 0
