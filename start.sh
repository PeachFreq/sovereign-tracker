#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

# Get local IP
IP=$(ipconfig getifaddr en0 2>/dev/null || echo "192.168.68.58")

echo "=== Sovereign Work Tracker ==="
echo ""

# Build frontend
echo "Building frontend..."
cd "$DIR/tracker-ui"
npm run build --silent
echo "Frontend built."
cd "$DIR"

# Kill any existing processes on our ports
lsof -ti:8765 2>/dev/null | xargs kill -9 2>/dev/null || true
lsof -ti:8766 2>/dev/null | xargs kill -9 2>/dev/null || true

# Start backend
echo "Starting backend on port 8765..."
python3 -m uvicorn api:app --host 0.0.0.0 --port 8765 --reload &
BACKEND_PID=$!

# Start frontend server
echo "Starting frontend on port 8766..."
cd "$DIR/tracker-ui/dist"
python3 -m http.server 8766 --bind 0.0.0.0 &
FRONTEND_PID=$!
cd "$DIR"

echo ""
echo "Backend:  http://$IP:8765"
echo "Frontend: http://$IP:8766"
echo "API Docs: http://$IP:8765/docs"
echo ""
echo "Open http://$IP:8766 on your iPhone"
echo "Tap Share → Add to Home Screen"
echo ""
echo "Press Ctrl+C to stop both servers"

cleanup() {
  kill $BACKEND_PID 2>/dev/null
  kill $FRONTEND_PID 2>/dev/null
}
trap cleanup EXIT

wait
