#!/bin/bash
# quarantine-blend.sh — Safely blend approved skills into ~/.qwen/skills/
# Protects omq_* functions, rejects arra_* DNA, logs everything

set -e

GREEN='\033[32m'
RED='\033[31m'
YLW='\033[33m'
DIM='\033[2m'
RST='\033[0m'

QUARANTINE="$HOME/.omq/quarantine"
APPROVED="$QUARANTINE/approved"
REJECTED="$QUARANTINE/rejected"
INSTALLED="$HOME/.qwen/skills"

log() { echo -e "${GREEN}✓${RST} $1"; }
warn() { echo -e "${YLW}⚠${RST} $1"; }
fail() { echo -e "${RED}✗${RST} $1"; }

if [ ! -d "$APPROVED" ] || [ -z "$(ls -A "$APPROVED" 2>/dev/null)" ]; then
  warn "No approved skills to blend"
  echo ""
  echo "First fetch updates: /quarantine --fetch"
  echo "Then approve:        /quarantine --approve <skill>"
  exit 0
fi

echo "═══════════════════════════════════════════"
echo "  🧬 BLENDING APPROVED SKILLS"
echo "═══════════════════════════════════════════"
echo ""

BLENDED=0
BLOCKED=0

for skill_dir in "$APPROVED"/*/; do
  [ -d "$skill_dir" ] || continue
  skill_name=$(basename "$skill_dir")

  echo -n "  Blending $skill_name... "

  # Safety check 1: Contains arra_* references?
  if [ -f "$skill_dir/SKILL.md" ] && grep -q "arra_" "$skill_dir/SKILL.md" 2>/dev/null; then
    fail "BLOCKED — contains arra_* functions"
    mv "$skill_dir" "$REJECTED/" 2>/dev/null
    echo "rejected — contains arra_* (not omq_*)" >> "$REJECTED/$skill_name/.status"
    BLOCKED=$((BLOCKED + 1))
    continue
  fi

  # Safety check 2: Contains external repo paths?
  if [ -f "$skill_dir/SKILL.md" ] && grep -q "Soul-Brews" "$skill_dir/SKILL.md" 2>/dev/null; then
    fail "BLOCKED — contains external branding"
    mv "$skill_dir" "$REJECTED/" 2>/dev/null
    echo "rejected — contains external branding" >> "$REJECTED/$skill_name/.status"
    BLOCKED=$((BLOCKED + 1))
    continue
  fi

  # Safety check 3: Skill file exists?
  if [ ! -f "$skill_dir/SKILL.md" ]; then
    fail "BLOCKED — no SKILL.md found"
    mv "$skill_dir" "$REJECTED/" 2>/dev/null
    echo "rejected — no SKILL.md" >> "$REJECTED/$skill_name/.status"
    BLOCKED=$((BLOCKED + 1))
    continue
  fi

  # All checks passed — blend
  dest="$INSTALLED/$skill_name"
  mkdir -p "$dest"
  cp -r "$skill_dir"/* "$dest/"

  # Record provenance
  echo "blended: $(date +%Y-%m-%d\ %H:%M)" >> "$dest/.provenance"
  echo "source: $(grep 'source:' "$APPROVED/$skill_name/.status" 2>/dev/null | cut -d' ' -f2)" >> "$dest/.provenance"

  log "BLENDED"
  BLENDED=$((BLENDED + 1))
done

echo ""
echo "═══════════════════════════════════════════"
echo "  BLEND COMPLETE: $BLENDED blended, $BLOCKED blocked"
echo "═══════════════════════════════════════════"

if [ $BLOCKED -gt 0 ]; then
  echo ""
  echo "Blocked skills (moved to rejected):"
  for f in "$REJECTED"/*/; do
    [ -d "$f" ] || continue
    name=$(basename "$f")
    reason=$(grep '^rejected' "$f/.status" 2>/dev/null | head -1)
    echo "  ✗ $name — $reason"
  done
fi
