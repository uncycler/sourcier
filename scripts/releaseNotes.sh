#!/usr/bin/env bash
# Prints Markdown release notes listing every commit since the previous release.
# Usage: scripts/releaseNotes.sh <tag> <repository url>
set -euo pipefail

tag=$1
repo_url=$2

# Compare a stable release with the previous stable release, so that its notes
# also cover the commits of its pre-releases.
exclude=()
if [[ $tag != *-* ]]; then
    exclude=(--exclude '*-*')
fi
previous=$(git describe --tags --abbrev=0 --match 'v*' "${exclude[@]}" "$tag^" 2>/dev/null || true)

breaking="" features="" fixes="" docs="" other=""
pattern='^([a-z]+)(\([^)]*\))?(!)?: '

while IFS=$'\t' read -r sha subject; do
    type="" bang=""
    if [[ $subject =~ $pattern ]]; then
        type=${BASH_REMATCH[1]}
        bang=${BASH_REMATCH[3]}
    fi
    # Break up `@name` so that package scopes do not notify GitHub users.
    line="- ${subject//@/@<!-- -->} ([\`${sha:0:7}\`]($repo_url/commit/$sha))"$'\n'
    if [[ -n $bang ]]; then
        breaking+=$line
    elif [[ $type == feat ]]; then
        features+=$line
    elif [[ $type == fix ]]; then
        fixes+=$line
    elif [[ $type == docs ]]; then
        docs+=$line
    else
        other+=$line
    fi
done < <(git log --no-merges --format='%H%x09%s' "${previous:+$previous..}$tag")

section() {
    if [[ -n $2 ]]; then
        printf '## %s\n\n%s\n' "$1" "$2"
    fi
}

section "Breaking changes" "$breaking"
section "Features" "$features"
section "Fixes" "$fixes"
section "Documentation" "$docs"
section "Other changes" "$other"

# The backticks are a literal Markdown code fence.
# shellcheck disable=SC2016
printf '## Docker image\n\n```sh\ndocker pull uncycler/sourcier:%s\n```\n\n' "${tag#v}"

if [[ -n $previous ]]; then
    printf '**Full changelog**: %s/compare/%s...%s\n' "$repo_url" "$previous" "$tag"
else
    printf '**Full changelog**: %s/commits/%s\n' "$repo_url" "$tag"
fi
