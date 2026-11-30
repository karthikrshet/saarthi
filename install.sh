#!/usr/bin/env bash
# Saarthi installer for macOS/Linux. Usage:
#   ./install.sh [--profile standard] [--pack typescript,payments] [--target claude,cursor] [--scope user]
# Runs the CLI from this checkout so you can install without npm.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if ! command -v node >/dev/null 2>&1; then
  echo "Saarthi needs Node.js 18 or newer: https://nodejs.org" >&2
  exit 1
fi
major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$major" -lt 18 ]; then
  echo "Node $(node --version) found; Saarthi needs 18 or newer." >&2
  exit 1
fi
if [ "$#" -eq 0 ]; then
  exec node "$here/bin/saarthi.js" setup
fi
exec node "$here/bin/saarthi.js" install "$@"
