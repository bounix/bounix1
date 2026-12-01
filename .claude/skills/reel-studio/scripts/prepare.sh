#!/usr/bin/env bash
# Prepares a raw clip for editing.
# usage: bash prepare.sh <input-video> <job-dir> [language|auto] [--no-matte]
# Produces in <job-dir>: clip.mp4 (1080x1920, 30 fps), audio.wav, words.json, face.json, fg.webm
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENGINE="$(dirname "$HERE")/engine"
CACHE="${REEL_STUDIO_CACHE:-$HOME/.cache/reel-studio}"
MODEL="${WHISPER_MODEL:-small}"
IN="$1"; JOB="$2"; LANG_ARG="${3:-auto}"; MATTE_FLAG="${4:-}"
mkdir -p "$JOB"
JOB="$(cd "$JOB" && pwd)"

read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$IN" | tr ',' ' ')
ROT=$(ffprobe -v error -select_streams v:0 -show_entries stream_side_data=rotation -of csv=p=0 "$IN" | head -1 || true)
if [ "${ROT#-}" = "90" ] || [ "${ROT#-}" = "270" ]; then t=$W; W=$H; H=$t; fi
echo "source: ${W}x${H}"

# Vertical or square: fill 1080x1920. Landscape: crop the centre to 9:16 (the face-track pass can refine later).
VF="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30"
ffmpeg -v error -y -i "$IN" -vf "$VF" -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$JOB/clip.mp4"
ffmpeg -v error -y -i "$JOB/clip.mp4" -vn -ac 1 -ar 16000 -c:a pcm_s16le "$JOB/audio.wav"
echo "normalised -> $JOB/clip.mp4"

(cd "$ENGINE" && node "$HERE/whisper.mjs" transcribe "$CACHE" "$MODEL" "$JOB/audio.wav" "$JOB/words.json" "$LANG_ARG")
python3 "$HERE/analyze.py" "$JOB" $MATTE_FLAG

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$JOB/clip.mp4")
echo "duration_ms=$(python3 -c "print(int(float('$DUR')*1000))")"
echo "done: $JOB"
