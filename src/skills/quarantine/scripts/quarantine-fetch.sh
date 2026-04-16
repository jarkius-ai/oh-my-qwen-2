#!/bin/bash
# quarantine-fetch.sh — Pull skill updates from upstream into quarantine
# Usage: bash quarantine-fetch.sh [--source <name>]

set -e

GREEN='\033[32m'
RED='\033[31m'
YLW='\033[33m'
DIM='\033[2m'
RST='\033[0m'

QUARANTINE="$HOME/.omq/quarantine"
INSTALLED="$HOME/.qwen/skills"
SOURCES_FILE="$QUARANTINE/sources.json"

log() { echo -e "${GREEN}✓${RST} $1"; }
warn() { echo -e "${YLW}⚠${RST} $1"; }
info() { echo -e "${DIM}$1${RST}"; }

mkdir -p "$QUARANTINE"/{upstream,pending,approved,rejected}

# Default sources
declare -a SOURCES=()
declare -a PATHS=()

# Source 1: arra upstream (ghq clone)
ARRA_SRC="$HOME/ghq/github.com/Soul-Brews-Studio/arra-oracle-skills-cli/src/skills"
if [ -d "$ARRA_SRC" ]; then
  SOURCES+=("arra-upstream")
  PATHS+=("$ARRA_SRC")
  log "Source: arra-upstream ($ARRA_SRC)"
else
  warn "arra-upstream not found at $ARRA_SRC"
fi

# Source 2: oh-my-qwen local
OMQ_SRC="$(cd "$(dirname "$0")/../.." && pwd)/src/skills"
if [ -d "$OMQ_SRC" ]; then
  SOURCES+=("oh-my-qwen")
  PATHS+=("$OMQ_SRC")
  log "Source: oh-my-qwen ($OMQ_SRC)"
fi

if [ ${#SOURCES[@]} -eq 0 ]; then
  echo -e "${RED}✗${RST} No upstream sources found"
  exit 1
fi

echo ""
info "Scanning for updates..."
echo ""

FETCHED=0
NEW=0
UPDATED=0

for i in "${!SOURCES[@]}"; do
  source_name="${SOURCES[$i]}"
  source_path="${PATHS[$i]}"

  for skill_dir in "$source_path"/*/; do
    [ -d "$skill_dir" ] || continue
    skill_name=$(basename "$skill_dir")

    # Skip internal templates
    [[ "$skill_name" == .* ]] && continue

    upstream_file="$skill_dir/SKILL.md"
    [ -f "$upstream_file" ] || continue

    installed_dir="$INSTALLED/$skill_name"
    installed_file="$installed_dir/SKILL.md"

    # Skip if already in pending
    if [ -d "$QUARANTINE/pending/$skill_name" ]; then
      continue
    fi

    if [ ! -d "$installed_dir" ] || [ ! -f "$installed_file" ]; then
      # New skill
      mkdir -p "$QUARANTINE/pending/$skill_name"
      cp -r "$skill_dir"/* "$QUARANTINE/pending/$skill_name/"
      echo "NEW" > "$QUARANTINE/pending/$skill_name/.status"
      echo "source: $source_name" >> "$QUARANTINE/pending/$skill_name/.status"
      echo "fetched: $(date +%Y-%m-%d\ %H:%M)" >> "$QUARANTINE/pending/$skill_name/.status"
      NEW=$((NEW + 1))
      FETCHED=$((FETCHED + 1))
      echo -e "  ${YLW}NEW${RST}  $skill_name (from $source_name)"
    elif [ "$upstream_file" -nt "$installed_file" ]; then
      # Updated skill — generate diff
      mkdir -p "$QUARANTINE/pending/$skill_name"
      cp -r "$skill_dir"/* "$QUARANTINE/pending/$skill_name/"
      diff "$installed_file" "$upstream_file" > "$QUARANTINE/pending/$skill_name/SKILL.diff" 2>/dev/null || true
      echo "UPDATED" > "$QUARANTINE/pending/$skill_name/.status"
      echo "source: $source_name" >> "$QUARANTINE/pending/$skill_name/.status"
      echo "fetched: $(date +%Y-%m-%d\ %H:%M)" >> "$QUARANTINE/pending/$skill_name/.status"
      UPDATED=$((UPDATED + 1))
      FETCHED=$((FETCHED + 1))

      # Quick diff stats
      if [ -f "$QUARANTINE/pending/$skill_name/SKILL.diff" ]; then
        added=$(grep -c '^>' "$QUARANTINE/pending/$skill_name/SKILL.diff" 2>/dev/null || echo 0)
        removed=$(grep -c '^<' "$QUARANTINE/pending/$skill_name/SKILL.diff" 2>/dev/null || echo 0)
        echo -e "  ${YLW}UPD${RST}  $skill_name (+$added/-$removed lines, from $source_name)"
      else
        echo -e "  ${YLW}UPD${RST}  $skill_name (from $source_name)"
      fi
    fi
  done
done

echo ""
if [ $FETCHED -eq 0 ]; then
  log "All skills up to date — no updates to fetch"
else
  echo "═══════════════════════════════════════════"
  echo -e "  ${GREEN}✓${RST} $FETCHED updates fetched ($NEW new, $UPDATED updated)"
  echo "═══════════════════════════════════════════"
  echo ""
  echo "Review with:  /quarantine --review"
  echo "Approve with: /quarantine --approve <skill>"
  echo "Reject with:  /quarantine --reject <skill>"
  echo "Blend with:   /quarantine --blend"
fi
