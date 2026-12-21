#!/usr/bin/env bash
set -euo pipefail

if [ -x "$HOME/.local/bin/hyperframes" ]; then
  exec "$HOME/.local/bin/hyperframes" "$@"
fi

NODE_BIN=""
for dir in $(ls -d "$HOME/.nvm/versions/node"/v2[2-9].*/bin 2>/dev/null | sort -V -r); do
  if [ -x "$dir/hyperframes" ]; then
    NODE_BIN="$dir"
    break
  fi
done

if [ -z "$NODE_BIN" ]; then
  echo "Error: hyperframes CLI (Node >=22) not found. Install via nvm install 22 && npm install -g hyperframes." >&2
  exit 1
fi

export PATH="$NODE_BIN:$PATH"
exec "$NODE_BIN/hyperframes" "$@"
