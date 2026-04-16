#!/bin/bash
# oh-my-qwen — One Command Setup
# Installs all oracle skills, omq workflow commands, and state directory
# Usage: bash scripts/setup.sh [--global] [--agent qwen]

set -e

GREEN='\033[32m'
RED='\033[31m'
YLW='\033[33m'
DIM='\033[2m'
RST='\033[0m'

log() { echo -e "${GREEN}✓${RST} $1"; }
warn() { echo -e "${YLW}⚠${RST} $1"; }
fail() { echo -e "${RED}✗${RST} $1"; exit 1; }

echo "═══════════════════════════════════════════"
echo "  🔮 oh-my-qwen v1.0.0 — Setup"
echo "═══════════════════════════════════════════"
echo ""

# ── Parse flags ──
GLOBAL=true
AGENT="qwen"
for arg in "$@"; do
  case "$arg" in
    --local) GLOBAL=false ;;
    --agent=*) AGENT="${arg#*=}" ;;
    --help|-h)
      echo "Usage: bash scripts/setup.sh [options]"
      echo ""
      echo "Options:"
      echo "  --local         Install locally (default: global)"
      echo "  --agent=AGENT   Target agent (default: qwen)"
      echo ""
      exit 0
      ;;
  esac
done

# ── Check prerequisites ──
echo "Checking prerequisites..."
which bun >/dev/null 2>&1 || fail "bun not found — install: brew install bun"
which jq >/dev/null 2>&1 || warn "jq not found — install: brew install jq"
echo ""

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
HOME_DIR="$HOME"

# ── Step 1: Install skills via arra CLI ──
echo "Installing oracle skills..."
GLOBAL_FLAG=""
[ "$GLOBAL" = true ] && GLOBAL_FLAG="-g"

bun run "$PROJECT_DIR/src/cli/index.ts" install $GLOBAL_FLAG -y --agent "$AGENT" --with-commands -p full 2>&1 | tail -5
log "All oracle skills absorbed (full profile: 26 skills)"
echo ""

# ── Step 2: Install omq workflow commands ──
echo "Installing omq workflow commands..."
OMQ_CMD="$HOME/.qwen/commands"

if [ -f "$PROJECT_DIR/commands/omq.md" ]; then
  cp "$PROJECT_DIR/commands/omq.md" "$OMQ_CMD/omq.md"
  log "commands/omq.md → $OMQ_CMD/omq.md"
else
  warn "commands/omq.md not found — symlink mode"
  if [ -L "$PROJECT_DIR/qwen-config" ]; then
    warn "Using symlinked ~/.qwen for commands"
  fi
fi

if [ -d "$PROJECT_DIR/commands/omq" ]; then
  mkdir -p "$OMQ_CMD/omq"
  for f in "$PROJECT_DIR/commands/omq"/*.md; do
    [ -f "$f" ] && cp "$f" "$OMQ_CMD/omq/"
  done
  log "commands/omq/*.md → $OMQ_CMD/omq/"
else
  warn "commands/omq/ not found"
fi

echo ""

# ── Step 3: Create state directory ──
echo "Creating state directory..."
mkdir -p "$HOME/.omq"
log "~/.omq/ created"
echo ""

# ── Step 4: Create symlink (dev mode) ──
echo "Creating dev symlink..."
cd "$PROJECT_DIR"
ln -sfn "$HOME/.qwen" "$PROJECT_DIR/qwen-config" 2>/dev/null || true
log "qwen-config → ~/.qwen/"
echo ""

# ── Step 5: Verify ──
echo "Verifying installation..."
ERRORS=0

for cmd in omq.md omq/interview.md omq/plan.md omq/ralph.md omq/team.md omq/verify.md; do
  if [ -f "$OMQ_CMD/$cmd" ]; then
    log "  $cmd"
  else
    fail "  MISSING: $cmd"
    ERRORS=$((ERRORS + 1))
  fi
done

SKILLS=$(ls "$HOME/.qwen/skills/" 2>/dev/null | wc -l | tr -d ' ')
log "  $SKILLS skills in ~/.qwen/skills/"

if [ "$ERRORS" -gt 0 ]; then
  echo ""
  fail "$ERRORS commands missing"
fi

echo ""
echo "═══════════════════════════════════════════"
echo "  ✅ oh-my-qwen setup complete!"
echo "═══════════════════════════════════════════"
echo ""
echo "  Start Qwen Code and try:"
echo "    /omq              — workflow overview"
echo "    /omq:interview    — scope clarification"
echo "    /omq:plan         — architecture + approval"
echo "    /omq:ralph        — persistent execution"
echo "    /omq:team         — parallel execution"
echo "    /omq:verify       — verification gate"
echo "    /recap            — session orientation"
echo "    /rrr              — retrospective"
echo ""
