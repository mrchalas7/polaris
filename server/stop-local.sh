#!/usr/bin/env bash
set -euo pipefail
LOG_DIR="/tmp"
echo "Stopping Polaris local stack (Flask, proxy, frontend)..."
[ -f "$LOG_DIR/polaris_flask.pid" ] && kill "$(cat $LOG_DIR/polaris_flask.pid)" 2>/dev/null || pkill -f app.py || true
[ -f "$LOG_DIR/polaris_proxy.pid" ] && kill "$(cat $LOG_DIR/polaris_proxy.pid)" 2>/dev/null || pkill -f "node server/index.js" || true
[ -f "$LOG_DIR/polaris_frontend.pid" ] && kill "$(cat $LOG_DIR/polaris_frontend.pid)" 2>/dev/null || pkill -f react-scripts || true
sleep 1
echo "Removing PID files..."
rm -f "$LOG_DIR/polaris_flask.pid" "$LOG_DIR/polaris_proxy.pid" "$LOG_DIR/polaris_frontend.pid" || true
echo "Stopped."
