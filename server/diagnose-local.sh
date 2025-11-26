#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT="/tmp/polaris_diagnostic.txt"
echo "Polaris diagnostic" > "$OUT"
echo "Date: $(date)" >> "$OUT"

echo "\n== Processes ==" >> "$OUT"
ps aux | egrep "react-scripts|node server/index.js|python3 .*app.py" | egrep -v egrep >> "$OUT" || true

echo "\n== Listeners ==" >> "$OUT"
echo "port 3000:" >> "$OUT"; lsof -i :3000 || true >> "$OUT"
echo "port 5002:" >> "$OUT"; lsof -i :5002 || true >> "$OUT"
echo "port 5003:" >> "$OUT"; lsof -i :5003 || true >> "$OUT"

echo "\n== Last logs (tail 300) ==" >> "$OUT"
[ -f /tmp/polaris_flask.log ] && { echo "--- flask ---" >> "$OUT"; tail -n 300 /tmp/polaris_flask.log >> "$OUT"; } || echo "no flask log" >> "$OUT"
[ -f /tmp/polaris_proxy.log ] && { echo "--- proxy ---" >> "$OUT"; tail -n 300 /tmp/polaris_proxy.log >> "$OUT"; } || echo "no proxy log" >> "$OUT"
[ -f /tmp/polaris_frontend.log ] && { echo "--- frontend ---" >> "$OUT"; tail -n 300 /tmp/polaris_frontend.log >> "$OUT"; } || echo "no frontend log" >> "$OUT"

echo "\n== HTTP checks ==" >> "$OUT"
curl -sS -m 5 http://127.0.0.1:5003/ | sed -n '1,20p' >> "$OUT" 2>&1 || echo "flask timed out" >> "$OUT"
curl -sS -m 5 http://127.0.0.1:5002/health >> "$OUT" 2>&1 || echo "proxy /health timed out" >> "$OUT"
curl -sS -m 10 -X POST http://127.0.0.1:5002/api/chat -H "Content-Type: application/json" -d '{"messages":[{"role":"user","content":"diagnostic"}]}' >> "$OUT" 2>&1 || echo "proxy POST timed out" >> "$OUT"

echo "Diagnostic saved to: $OUT"
cat "$OUT" | sed -n '1,240p'
