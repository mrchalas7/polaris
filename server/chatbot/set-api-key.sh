#!/usr/bin/env bash
# Safe helper to store GEMINI_API_KEY in server/chatbot/.env with restrictive permissions
set -euo pipefail

OUT_FILE="$(dirname "$0")/.env"

usage(){
  cat <<EOF
Usage: $0 [API_KEY]

If API_KEY is provided as an argument, it will be written to $OUT_FILE.
If no argument is provided the script will prompt you to paste the key (silent input).

The file will be created with permissions 600 and will NOT be committed (it's in .gitignore).
EOF
}

if [ "${1-}" = "-h" ] || [ "${1-}" = "--help" ]; then
  usage
  exit 0
fi

if [ -n "${1-}" ]; then
  KEY="$1"
else
  # Prompt silently for the key
  echo -n "Enter GEMINI_API_KEY (input hidden): "
  stty -echo
  read -r KEY || true
  stty echo
  echo
fi

if [ -z "$KEY" ]; then
  echo "No key provided. Aborting." >&2
  exit 1
fi

cat > "$OUT_FILE" <<EOF
GEMINI_API_KEY=$KEY
EOF

chmod 600 "$OUT_FILE"
echo "Wrote key to $OUT_FILE (permissions 600)."
