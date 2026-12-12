#!/usr/bin/env bash
# Move a gatherKids issue or PR to a Roadmap status (and optionally set Agent/Risk).
# Usage:
#   scripts/agent/move-roadmap-status.sh <issue-or-pr-number> "<status>" [--agent <Agent>] [--risk <Risk>]
# Status: "Backlog" | "Ready for Agent" | "Agent Working" | "Needs Thomas" | "PR Review" | "On Hold"
# (Never sets "Done" — agents must not mark work Done.)
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <issue-or-pr-number> <status> [--agent <Cursor|Copilot|Codex|Claude|Human>] [--risk <Low|Medium|High>]" >&2
  exit 2
fi

NUMBER="$1"
STATUS="$2"
shift 2

AGENT=""
RISK=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --agent) AGENT="${2:-}"; shift 2 ;;
    --risk)  RISK="${2:-}"; shift 2 ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done

PROJECT_OWNER="tzlukoma"
PROJECT_NUMBER="7"
PROJECT_ID="PVT_kwHOADGsxM4BB0Jz"
STATUS_FIELD_ID="PVTSSF_lAHOADGsxM4BB0Jzzg0NcCw"
AGENT_FIELD_ID="PVTSSF_lAHOADGsxM4BB0Jzzhg1cPI"
RISK_FIELD_ID="PVTSSF_lAHOADGsxM4BB0Jzzhg1cPU"

case "$STATUS" in
  "Backlog")         STATUS_OPT="f75ad846" ;;
  "Ready for Agent") STATUS_OPT="d178a03b" ;;
  "Agent Working")   STATUS_OPT="47fc9ee4" ;;
  "Needs Thomas")    STATUS_OPT="8f6b391f" ;;
  "PR Review")       STATUS_OPT="d111807d" ;;
  "On Hold")         STATUS_OPT="c2a861f3" ;;
  "Done")
    echo "Refusing to set Status to 'Done' (prohibited by AGENTS.md)." >&2
    exit 1
    ;;
  *)
    echo "Unknown status: $STATUS" >&2
    exit 2
    ;;
esac

ITEM_ID="$(gh project item-list "$PROJECT_NUMBER" --owner "$PROJECT_OWNER" --limit 200 --format json \
  | jq -r --argjson num "$NUMBER" '.items[] | select(.content.number == $num) | .id' | head -n 1)"

if [[ -z "$ITEM_ID" ]]; then
  echo "Issue/PR #$NUMBER not found on Roadmap project #$PROJECT_NUMBER (or missing project scope)." >&2
  exit 1
fi

gh project item-edit --id "$ITEM_ID" --project-id "$PROJECT_ID" --field-id "$STATUS_FIELD_ID" --single-select-option-id "$STATUS_OPT" >/dev/null
echo "Roadmap #$NUMBER -> Status: $STATUS"

if [[ -n "$AGENT" ]]; then
  case "$AGENT" in
    Cursor)  AGENT_OPT="d9c19220" ;;
    Copilot) AGENT_OPT="91796f78" ;;
    Codex)   AGENT_OPT="48609a73" ;;
    Claude)  AGENT_OPT="c59e3357" ;;
    Human)   AGENT_OPT="eb33e324" ;;
    *) echo "Unknown agent: $AGENT" >&2; exit 2 ;;
  esac
  gh project item-edit --id "$ITEM_ID" --project-id "$PROJECT_ID" --field-id "$AGENT_FIELD_ID" --single-select-option-id "$AGENT_OPT" >/dev/null
  echo "Roadmap #$NUMBER -> Agent: $AGENT"
fi

if [[ -n "$RISK" ]]; then
  case "$RISK" in
    Low)    RISK_OPT="3403f598" ;;
    Medium) RISK_OPT="c87a97dc" ;;
    High)   RISK_OPT="84e38e7c" ;;
    *) echo "Unknown risk: $RISK" >&2; exit 2 ;;
  esac
  gh project item-edit --id "$ITEM_ID" --project-id "$PROJECT_ID" --field-id "$RISK_FIELD_ID" --single-select-option-id "$RISK_OPT" >/dev/null
  echo "Roadmap #$NUMBER -> Risk: $RISK"
fi
