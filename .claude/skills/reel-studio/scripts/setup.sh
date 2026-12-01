#!/usr/bin/env bash
# Installs everything Reel Studio needs. Safe to run repeatedly: each step is skipped when already done.
# Usage: bash .claude/skills/reel-studio/scripts/setup.sh [whisper-model]   (default model: small)
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(dirname "$HERE")"
ENGINE="$ROOT/engine"
CACHE="${REEL_STUDIO_CACHE:-$HOME/.cache/reel-studio}"
MODEL="${1:-${WHISPER_MODEL:-small}}"
mkdir -p "$CACHE/models"

echo "[1/4] Remotion engine dependencies"
if [ ! -d "$ENGINE/node_modules/remotion" ]; then
  (cd "$ENGINE" && npm ci --no-audit --no-fund --loglevel=error)
fi

echo "[2/4] Python packages (face tracking + background cut-out)"
if ! python3 -c "import mediapipe, cv2, numpy" 2>/dev/null; then
  pip3 install --quiet --disable-pip-version-check mediapipe==1.2.3 opencv-python-headless numpy
fi
# MediaPipe loads libEGL even on CPU.
if [ "$(uname -s)" = "Linux" ] && ! ldconfig -p 2>/dev/null | grep -q libEGL.so.1; then
  SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
  $SUDO apt-get install -y -q libegl1 libgles2 >/dev/null 2>&1 \
    || { $SUDO apt-get update -q >/dev/null && $SUDO apt-get install -y -q libegl1 libgles2 >/dev/null; }
fi

echo "[3/4] MediaPipe models"
dl() { [ -s "$2" ] || curl -fsSL -o "$2" "$1"; }
dl https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite "$CACHE/models/face.tflite"
dl https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite "$CACHE/models/selfie_multiclass.tflite"

echo "[4/4] whisper.cpp + model '$MODEL'"
(cd "$ENGINE" && NODE_USE_ENV_PROXY=1 node "$HERE/whisper.mjs" install "$CACHE" "$MODEL")

command -v ffmpeg >/dev/null || { echo "ffmpeg is missing: install it (apt-get install -y ffmpeg)"; exit 1; }
echo "Reel Studio is ready. Cache: $CACHE"
