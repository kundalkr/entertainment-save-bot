#!/usr/bin/env bash
BRANCH=$(git rev-parse --abbrev-ref HEAD)

if [ "$BRANCH" != "master" ]; then
  echo "⚠️  WARNING: You are on branch '$BRANCH', not 'master'."
  read -p "Deploy anyway? (y/N) " answer
  [ "$answer" = "y" ] || { echo "Deploy cancelled."; exit 1; }
fi
