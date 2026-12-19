#!/usr/bin/env bash
# Create the public GitHub repository, push main, and create one branch per team member.
# Run this only after the user has said go, and only when she is logged in:  gh auth login
set -euo pipefail

REPO="${1:-pccqi-platform}"
OWNER="$(gh api user -q .login)"

echo "Creating public repository $OWNER/$REPO ..."
gh repo create "$REPO" --public --source=. --remote=origin --description \
  "Patient-Centered Care Quality Improvement Platform - CSE251 Software Engineering" || true

git branch -M main
git push -u origin main

# One branch per member, as the bonus requires.
for member in anan mariam mohamed noor youssef menna; do
  if git show-ref --quiet "refs/heads/member/$member"; then
    echo "branch member/$member already exists"
  else
    git branch "member/$member"
  fi
  git push origin "member/$member"
done

echo
echo "Done: https://github.com/$OWNER/$REPO"
echo "Each member should now:"
echo "  git checkout member/<name>"
echo "  # edit something small, then:"
echo "  git commit -am 'Member <name>: <what changed>'"
echo "  git push"
