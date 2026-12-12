#!/usr/bin/env bash
# Bootstrap a dedicated worktree and GitHub status for a gatherKids ticket in one command.
# Usage:
#   scripts/agent/start-ticket.sh <issue-number> <type/short-name> [--agent <Agent>] [--risk <Low|Medium|High>]
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <issue-number> <type/short-name> [--agent <Agent>] [--risk <Low|Medium|High>]" >&2
  exit 2
fi

ISSUE="$1"
BRANCH="$2"
shift 2

SLUG="${BRANCH#*/}"
if [[ "$SLUG" == "$BRANCH" ]]; then
  echo "Branch must include Conventional Commit prefix (e.g. feat/my-slug, fix/my-slug): $BRANCH" >&2
  exit 2
fi

EXTRA_ARGS=("$@")
REPO_ROOT="$(git rev-parse --show-toplevel)"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

git -C "$REPO_ROOT" fetch origin main --quiet

# Detect whether we are already inside a secondary worktree (avoid nesting).
GIT_DIR="$(git -C "$REPO_ROOT" rev-parse --git-dir)"
GIT_COMMON="$(git -C "$REPO_ROOT" rev-parse --git-common-dir)"
if [[ "$GIT_DIR" != "$GIT_COMMON" ]]; then
  TARGET_DIR="$REPO_ROOT"
  git -C "$TARGET_DIR" checkout -B "$BRANCH" origin/main --quiet
  WORKTREE_NOTE="reused existing worktree"
else
  mkdir -p "$REPO_ROOT/.worktrees"
  TARGET_DIR="$REPO_ROOT/.worktrees/$SLUG"
  if [[ -d "$TARGET_DIR" ]]; then
    echo "Worktree already exists: $TARGET_DIR" >&2
    exit 1
  fi
  git -C "$REPO_ROOT" worktree add -b "$BRANCH" "$TARGET_DIR" origin/main --quiet
  WORKTREE_NOTE="created worktree"
fi

# Install node_modules only if missing or lockfile hash changed.
LOCK_HASH="$(shasum -a 256 "$TARGET_DIR/package-lock.json" | awk '{print $1}')"
STAMP_FILE="$TARGET_DIR/node_modules/.gather-kids-lock.sha256"
if [[ ! -d "$TARGET_DIR/node_modules" || ! -f "$STAMP_FILE" || "$(cat "$STAMP_FILE")" != "$LOCK_HASH" ]]; then
  npm --prefix "$TARGET_DIR" ci --prefer-offline --loglevel=error --no-audit --no-fund >/dev/null
  echo "$LOCK_HASH" > "$STAMP_FILE"
  DEPS_NOTE="installed (npm ci)"
else
  DEPS_NOTE="up to date"
fi

# Best-effort GitHub label + Roadmap update (non-fatal if token lacks permissions).
GH_NOTE="updated"
if ! gh issue edit "$ISSUE" --repo tzlukoma/gather-kids --add-label "agent:managed" >/dev/null 2>&1; then
  GH_NOTE="label skipped (permissions)"
fi
if ! "$SCRIPT_DIR/move-roadmap-status.sh" "$ISSUE" "Agent Working" "${EXTRA_ARGS[@]}" >/dev/null 2>&1; then
  GH_NOTE="${GH_NOTE}; roadmap skipped (permissions)"
fi

echo "Ticket #$ISSUE ready"
echo "  Branch:   $BRANCH"
echo "  Worktree: $TARGET_DIR ($WORKTREE_NOTE)"
echo "  Deps:     $DEPS_NOTE"
echo "  GitHub:   $GH_NOTE"
