#!/usr/bin/env bash
# Renders previews or the final video from <job-dir>/edit.json.
# usage: bash render.sh <job-dir> preview [ms ms ms ...]   -> <job-dir>/preview/*.jpg + contact sheet
#        bash render.sh <job-dir> final [output.mp4]         -> finished MP4 (default <job-dir>/final.mp4)
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENGINE="$(dirname "$HERE")/engine"
JOB="$(cd "$1" && pwd)"; MODE="$2"; shift 2
BROWSER="${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}"
BFLAG=(); [ -x "$BROWSER" ] && BFLAG=(--browser-executable="$BROWSER")
# Fill defaults (words, files, duration) so edit.json only needs style, captions and scenes.
python3 - "$JOB" <<'PY'
import json, os, subprocess, sys
job = sys.argv[1]
plan = json.load(open(os.path.join(job, "edit.json")))
if "words" not in plan:
    plan["words"] = json.load(open(os.path.join(job, "words.json")))["words"]
plan.setdefault("video", "clip.mp4")
if "foreground" not in plan and os.path.exists(os.path.join(job, "fg.webm")):
    plan["foreground"] = "fg.webm"
if "faceTrack" not in plan and os.path.exists(os.path.join(job, "face.json")):
    plan["faceTrack"] = "face.json"
if "durationMs" not in plan:
    d = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                 os.path.join(job, plan["video"])]).decode().strip()
    plan["durationMs"] = int(float(d) * 1000)
n = len(plan["words"])
for g in plan.get("captions", []):
    bad = [i for i in g["words"] + g.get("emphasis", []) if not 0 <= i < n]
    if bad:
        sys.exit(f"caption group {g['words']} uses word indices that do not exist: {bad}")
json.dump(plan, open(os.path.join(job, "props.json"), "w"))
PY
COMMON=(--props="$JOB/props.json" --public-dir="$JOB" "${BFLAG[@]}" --log=error)

cd "$ENGINE"
if [ "$MODE" = "preview" ]; then
  mkdir -p "$JOB/preview"; rm -f "$JOB/preview"/*.jpg
  if [ $# -eq 0 ]; then
    D=$(python3 -c "import json;print(json.load(open('$JOB/props.json'))['durationMs'])")
    set -- $(python3 -c "d=$D;print(' '.join(str(int(d*k/9)) for k in range(1,9)))")
  fi
  for ms in "$@"; do
    f=$(( ms * 30 / 1000 ))
    npx remotion still src/index.ts Reel "$JOB/preview/$(printf '%06d' "$ms").jpg" --frame="$f" --image-format=jpeg --scale=0.5 "${COMMON[@]}"
  done
  n=$(ls "$JOB/preview"/*.jpg | wc -l); cols=$(( n < 4 ? n : 4 ))
  ffmpeg -v error -y -pattern_type glob -i "$JOB/preview/*.jpg" -vf "tile=${cols}x$(( (n + cols - 1) / cols )):padding=8:color=white" -frames:v 1 "$JOB/preview/sheet.jpg"
  echo "preview: $JOB/preview/sheet.jpg"
else
  OUT="${1:-$JOB/final.mp4}"
  npx remotion render src/index.ts Reel "$OUT" --codec=h264 --crf=18 --audio-codec=aac --concurrency="${CONCURRENCY:-50%}" "${COMMON[@]}"
  echo "final: $OUT"
fi
