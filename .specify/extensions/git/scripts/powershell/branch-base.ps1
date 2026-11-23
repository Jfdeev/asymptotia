#!/usr/bin/env pwsh
# Git extension: branch-base.ps1
# Shared by create-new-feature.ps1 and create-subrepo-branches.ps1. Kept apart
# from git-common.ps1 so dot-sourcing it never overrides the core common.ps1 helpers.
# ---------------------------------------------------------------------------
# Work branches are born from an up-to-date origin/main, or origin/master in
# repos that still use it (devkit D16/D21).
# ---------------------------------------------------------------------------

$SpecKitBaseCandidates = @('main', 'master')
# Set per repo by Update-SpecKitBase; callers read it after the refresh.
$script:SpecKitBaseBranch = ''
# Exit code used when an existing branch carries commits inherited from another
# remote branch (develop, another feature...). Callers must stop and ask the dev.
$SpecKitExitInherited = 3
# Exit code used when the sub-repo has uncommitted changes before a checkout.
# Callers must stop and ask the dev instead of switching: `git checkout`/
# `checkout -b` carries uncommitted changes along to whatever branch is
# checked out next, so switching silently can drag unrelated WIP onto the new
# branch (found in the sonar-validator pilot of 2026-10-22, with real
# uncommitted work from another feature).
$SpecKitExitDirty = 4

# Resolve and refresh the repo's base branch: the first candidate that exists on
# origin wins and is stored in $SpecKitBaseBranch. A failed fetch only warns (the
# local origin/<base> is used); no candidate on origin is an error, because there
# is nothing safe to branch from.
function Update-SpecKitBase {
    param([string]$RepoRoot)
    $ErrorActionPreference = 'Continue'
    $env:GIT_TERMINAL_PROMPT = '0'
    $script:SpecKitBaseBranch = ''
    foreach ($candidate in $SpecKitBaseCandidates) {
        git -C $RepoRoot fetch --quiet origin $candidate 2>&1 | Out-Null
        $fetched = ($LASTEXITCODE -eq 0)
        git -C $RepoRoot rev-parse --verify --quiet "refs/remotes/origin/$candidate" 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            $script:SpecKitBaseBranch = $candidate
            if (-not $fetched) {
                [Console]::Error.WriteLine("[specify] Warning: 'git fetch origin $candidate' failed in $RepoRoot; using the local origin/$candidate")
            }
            return $true
        }
    }
    [Console]::Error.WriteLine("Error: neither origin/main nor origin/master found in $RepoRoot; work branches must be created from one of them.")
    return $false
}

function Test-SpecKitRef {
    param([string]$RepoRoot, [string]$Ref)
    $ErrorActionPreference = 'Continue'
    git -C $RepoRoot show-ref --verify --quiet $Ref 2>&1 | Out-Null
    return ($LASTEXITCODE -eq 0)
}

# True when the branch exists locally or on origin.
function Test-SpecKitBranchExists {
    param([string]$RepoRoot, [string]$Branch)
    return (Test-SpecKitRef $RepoRoot "refs/heads/$Branch") -or (Test-SpecKitRef $RepoRoot "refs/remotes/origin/$Branch")
}

# Returns the `git status --porcelain` lines when the working tree has
# uncommitted changes (staged or not, tracked or untracked); empty when clean.
function Get-SpecKitDirtyWorktree {
    param([string]$RepoRoot)
    $ErrorActionPreference = 'Continue'
    return @(git -C $RepoRoot status --porcelain 2>$null)
}

# One entry per commit of origin/<base>..<branch> that is also contained in another
# remote branch (excluding origin/<branch> and origin/HEAD):
#   <short-sha> <subject> [in: origin/develop, ...]
# An empty result means the branch only carries its own work.
function Get-SpecKitInheritedCommits {
    param([string]$RepoRoot, [string]$Branch)
    $ErrorActionPreference = 'Continue'
    $ref = if (Test-SpecKitRef $RepoRoot "refs/heads/$Branch") { "refs/heads/$Branch" } else { "refs/remotes/origin/$Branch" }
    # Other remote branches must be current for the check to mean anything.
    $env:GIT_TERMINAL_PROMPT = '0'
    git -C $RepoRoot fetch --quiet --prune origin 2>&1 | Out-Null
    $ignored = @("origin/$Branch", 'origin/HEAD', 'origin')
    $inherited = @()
    foreach ($commit in @(git -C $RepoRoot rev-list "refs/remotes/origin/$SpecKitBaseBranch..$ref" 2>$null)) {
        if ([string]::IsNullOrWhiteSpace($commit)) { continue }
        $others = @(git -C $RepoRoot branch -r --contains $commit --format='%(refname:short)' 2>$null |
            ForEach-Object { $_.Trim() } | Where-Object { $_ -and ($ignored -notcontains $_) })
        if ($others.Count -gt 0) {
            $summary = (git -C $RepoRoot log -1 --format='%h %s' $commit 2>$null)
            $inherited += "$summary [in: $($others -join ', ')]"
        }
    }
    return ,$inherited
}
