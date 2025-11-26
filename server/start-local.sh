#!/usr/bin/env bash
# Inicio ordenado de servicios locales para desarrollo (Flask, proxy, frontend)
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="/tmp"

echo "Starting Polaris local stack..."

cd "$ROOT_DIR/server/chatbot"
echo "Stopping any existing Flask instances..."
pkill -f "app.py" || true
nohup python3 app.py > "$LOG_DIR/polaris_flask.log" 2>&1 &
echo $! > "$LOG_DIR/polaris_flask.pid"
echo "Flask started (pid $(cat $LOG_DIR/polaris_flask.pid)). Log: $LOG_DIR/polaris_flask.log"

cd "$ROOT_DIR"
echo "Stopping any existing proxy instances..."
pkill -f "node server/index.js" || true
nohup env USE_LOCAL_CHATBOT=1 node server/index.js > "$LOG_DIR/polaris_proxy.log" 2>&1 &
echo $! > "$LOG_DIR/polaris_proxy.pid"
echo "Proxy started (pid $(cat $LOG_DIR/polaris_proxy.pid)). Log: $LOG_DIR/polaris_proxy.log"

echo "Stopping any existing frontend instances..."
pkill -f react-scripts || true
cd "$ROOT_DIR"
nohup npm start > "$LOG_DIR/polaris_frontend.log" 2>&1 &
echo $! > "$LOG_DIR/polaris_frontend.pid"
echo "Frontend started (pid $(cat $LOG_DIR/polaris_frontend.pid)). Log: $LOG_DIR/polaris_frontend.log"

echo "Waiting for services to become available..."
for i in {1..12}; do
  sleep 1
  if nc -z localhost 5003 && nc -z localhost 5002 && nc -z localhost 3000; then
    echo "All ports open: 5003, 5002, 3000"
    break
  fi
done

echo "Health checks:"
curl -sS -m 3 http://127.0.0.1:5003/ | sed -n '1,6p' || echo "Flask not responding yet"
curl -sS -m 3 http://127.0.0.1:5002/health || echo "Proxy not responding yet"
echo "Start complete. Logs in /tmp/polaris_*.log"
