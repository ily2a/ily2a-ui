#!/bin/bash
# bash take.sh <a folder outside the repository>: fetches what the Mac has saved on three-shots, unpacks it in <folder>/<commit>, and prints its log.
to=${1:?a folder}; git fetch -q origin "+refs/heads/three-shots:refs/remotes/origin/three-shots" || exit 1
head=$(git rev-parse --short origin/three-shots); mkdir -p "$to/$head"; git archive origin/three-shots | tar -x -C "$to/$head"
git log -1 --format='%h %s (%cd)' --date=format:%H:%M origin/three-shots; cat "$to/$head/results.txt"
