#!/bin/bash

# Function to cleanup background processes on exit
cleanup() {
  echo "Stopping services..."
  # Kill all child processes in the same process group
  kill 0
  exit
}

trap cleanup EXIT INT TERM

# Ensure we are in the project root
cd "$(dirname "$0")"

# Kill any existing processes on ports to prevent EADDRINUSE
echo "Cleaning up ports..."
lsof -ti:5002 | xargs kill -9 2>/dev/null
lsof -ti:5003 | xargs kill -9 2>/dev/null

# 1. Start Python Chatbot (Port 5003)
echo "Starting Chatbot (Port 5003)..."
source .venv/bin/activate
(cd server/chatbot && python3 app.py) > backend.log 2>&1 &

# 2. Start Node Proxy (Port 5002)
echo "Starting Proxy (Port 5002)..."
(cd server && node index.js) > proxy.log 2>&1 &

# Wait a moment for backends to initialize
sleep 2

# 3. Start React Frontend (Port 3000)
echo "Starting Frontend..."
# Use npm exec to ensure react-scripts is found
npm exec react-scripts start
