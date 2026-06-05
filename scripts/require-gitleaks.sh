#!/usr/bin/env sh
if ! command -v gitleaks >/dev/null 2>&1; then
  echo ""
  echo "[gitleaks] gitleaks is not installed. Secret content scanning is required for commits/pushes."
  echo "Install: brew install gitleaks"
  echo "Verify:  gitleaks version"
  echo ""
  exit 1
fi
