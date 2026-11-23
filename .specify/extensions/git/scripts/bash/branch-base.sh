#!/usr/bin/env bash
# Git extension: branch-base.sh
# Shared by create-new-feature.sh and create-subrepo-branches.sh. Kept apart
# from git-common.sh so sourcing it never overrides the core common.sh helpers.
# ---------------------------------------------------------------------------
# Work branches are born from an up-to-date origin/main, or origin/master in
# repos that still use it (devkit D16/D21).
# ---------------------------------------------------------------------------

SPEC_KIT_BASE_CANDIDATES=(main master)
# Set per repo by spec_kit_refresh_base; callers read it after the refresh.
SPEC_KIT_BASE_BRANCH=""
# Exit code used when an existing branch carries commits inherited from another
# remote branch (develop, another feature...). Callers must stop and ask the dev.
SPEC_KIT_EXIT_INHERITED=3
# Exit code used when the sub-repo has uncommitted changes before a checkout.
# Callers must stop and ask the dev instead of switching: `git checkout`/
# `checkout -b` carries uncommitted changes along to whatever branch is
# checked out next, so switching silently can drag unrelated WIP onto the new
# branch (found in the sonar-validator pilot of 2026-10-22, with real
# uncommitted work from another feature).
SPEC_KIT_EXIT_DIRTY=4

# Resolve and refresh the repo's base branch: the first candidate that exists on
# origin wins. Sets SPEC_KIT_BASE_BRANCH, so call it outside a subshell. A failed
# fetch only warns (the local origin/<base> is used); no candidate on origin is
# an error, because there is nothing safe to branch from.
spec_kit_refresh_base() {
    local repo="$1" candidate fetched
    SPEC_KIT_BASE_BRANCH=""
    for candidate in "${SPEC_KIT_BASE_CANDIDATES[@]}"; do
        fetched=true
        GIT_TERMINAL_PROMPT=0 git -C "$repo" fetch --quiet origin "$candidate" >/dev/null 2>&1 || fetched=false
        if git -C "$repo" rev-parse --verify --quiet "refs/remotes/origin/$candidate" >/dev/null; then
            SPEC_KIT_BASE_BRANCH="$candidate"
            if [ "$fetched" != true ]; then
                echo "[specify] Warning: 'git fetch origin $candidate' failed in $repo; using the local origin/$candidate" >&2
            fi
            return 0
        fi
    done
    echo "Error: neither origin/main nor origin/master found in $repo; work branches must be created from one of them." >&2
    return 1
}

# True when the branch exists locally or on origin.
spec_kit_branch_exists() {
    local repo="$1" branch="$2"
    git -C "$repo" show-ref --verify --quiet "refs/heads/$branch" ||
        git -C "$repo" show-ref --verify --quiet "refs/remotes/origin/$branch"
}

# Prints the `git status --porcelain` lines when the working tree has
# uncommitted changes (staged or not, tracked or untracked); empty when clean.
spec_kit_dirty_worktree() {
    local repo="$1"
    git -C "$repo" status --porcelain
}

# Prints one line per commit of origin/<base>..<branch> that is also contained in
# another remote branch (excluding origin/<branch> and origin/HEAD):
#   <short-sha> <subject> [in: origin/develop, ...]
# Empty output means the branch only carries its own work.
spec_kit_inherited_commits() {
    local repo="$1" branch="$2" ref commit others
    if git -C "$repo" show-ref --verify --quiet "refs/heads/$branch"; then
        ref="refs/heads/$branch"
    else
        ref="refs/remotes/origin/$branch"
    fi
    # Other remote branches must be current for the check to mean anything.
    GIT_TERMINAL_PROMPT=0 git -C "$repo" fetch --quiet --prune origin >/dev/null 2>&1 || true
    for commit in $(git -C "$repo" rev-list "refs/remotes/origin/$SPEC_KIT_BASE_BRANCH..$ref"); do
        others=$(git -C "$repo" branch -r --contains "$commit" --format='%(refname:short)' |
            grep -vxF -e "origin/$branch" -e 'origin/HEAD' -e 'origin' | paste -sd, - | sed 's/,/, /g') || true
        [ -n "$others" ] && printf '%s [in: %s]\n' "$(git -C "$repo" log -1 --format='%h %s' "$commit")" "$others"
    done
    return 0
}

# Minimal JSON string escaper (backslash, quote, control chars).
spec_kit_json_string() {
    local s="$1"
    s="${s//\/\\}"; s="${s//\"/\\\"}"; s="${s//$'\t'/\t}"; s="${s//$'\r'/}"; s="${s//$'\n'/\n}"
    printf '"%s"' "$s"
}

# JSON array from newline-separated lines.
spec_kit_json_array() {
    local line out="" sep=""
    while IFS= read -r line; do
        [ -z "$line" ] && continue
        out+="$sep$(spec_kit_json_string "$line")"; sep=","
    done <<<"$1"
    printf '[%s]' "$out"
}
