"""Cut a prepared job: keep only some time ranges (drop retakes, silences, bloopers).

usage: python3 cut.py <job_dir> <out_dir> START-END [START-END ...]     (milliseconds)
  e.g. python3 cut.py ~/reels/x/base ~/reels/x/cut 1850-41700 51880-62300
  add --words-only to re-time words.json/face.json without re-cutting the media.

Re-cuts clip.mp4, audio.wav and fg.webm (keeping transparency), and re-times words.json and
face.json, so the output folder can be planned and rendered like any prepared job.
Pick cut points inside pauses: check loudness around them first (see SKILL.md, "Cutting").
"""
import json
import os
import subprocess
import sys

src, dst = sys.argv[1], sys.argv[2]
ranges = [tuple(int(x) for x in r.split("-")) for r in sys.argv[3:] if not r.startswith("--")]
if not ranges or any(b <= a for a, b in ranges):
    sys.exit("give at least one START-END range in ms, with END > START")
words_only = "--words-only" in sys.argv
os.makedirs(dst, exist_ok=True)
FADE = 0.012  # seconds of audio fade at each join, avoids clicks


def trim_filter(kind, with_audio):
    parts, labels = [], []
    for i, (a, b) in enumerate(ranges):
        s, e = a / 1000, b / 1000
        parts.append(f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS[v{i}]")
        lab = f"[v{i}]"
        if with_audio:
            d = e - s
            parts.append(
                f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d={FADE},afade=t=out:st={d - FADE}:d={FADE}[a{i}]"
            )
            lab += f"[a{i}]"
        labels.append(lab)
    n = len(ranges)
    out = "[v][a]" if with_audio else "[v]"
    parts.append("".join(labels) + f"concat=n={n}:v=1:a={1 if with_audio else 0}{out}")
    return ";".join(parts)


def run(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


if not words_only:
  run(["-i", f"{src}/clip.mp4", "-filter_complex", trim_filter("v", True), "-map", "[v]", "-map", "[a]",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
       "-movflags", "+faststart", f"{dst}/clip.mp4"])
  run(["-i", f"{dst}/clip.mp4", "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", f"{dst}/audio.wav"])
if os.path.exists(f"{src}/fg.webm") and not words_only:
    # libvpx-vp9 must be the decoder too, or the alpha channel is dropped.
    run(["-c:v", "libvpx-vp9", "-i", f"{src}/fg.webm", "-filter_complex",
         trim_filter("v", False).replace("[0:v]trim", "[0:v]format=yuva420p,trim"), "-map", "[v]", "-an",
         "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "5M", "-deadline", "realtime", "-cpu-used", "8",
         "-row-mt", "1", "-auto-alt-ref", "0", f"{dst}/fg.webm"])


def remap(t):
    """Map an original time to the cut timeline, or None if it was removed."""
    off = 0
    for a, b in ranges:
        if a <= t <= b:
            return off + (t - a)
        off += b - a
    return None


words = json.load(open(f"{src}/words.json"))
kept = []
for w in words["words"]:
    # Whisper start times can run early into a pause, so also accept words whose end is kept.
    mid = (w["startMs"] + w["endMs"]) / 2
    if remap(mid) is None:
        mid = w["endMs"] - 40
    if remap(mid) is None:
        continue
    s = remap(max(w["startMs"], next(a for a, b in ranges if a <= mid <= b)))
    e = remap(min(w["endMs"], next(b for a, b in ranges if a <= mid <= b)))
    kept.append({"text": w["text"], "startMs": int(s), "endMs": int(max(e, s + 80))})
words["words"] = kept
json.dump(words, open(f"{dst}/words.json", "w"), indent=1)

if os.path.exists(f"{src}/face.json"):
    face = json.load(open(f"{src}/face.json"))
    pts = []
    for p in face["points"]:
        m = remap(p["t"])
        if m is not None:
            pts.append({**p, "t": int(m)})
    # Resample to the original rate so index = time * fps holds again.
    fps = face["fps"]
    total = sum(b - a for a, b in ranges)
    res, j = [], 0
    for k in range(int(total / 1000 * fps) + 1):
        t = k * 1000 / fps
        while j + 1 < len(pts) and pts[j + 1]["t"] <= t:
            j += 1
        res.append({**pts[j], "t": int(t)})
    json.dump({"fps": fps, "points": res}, open(f"{dst}/face.json", "w"))

print(f"kept {len(kept)} words, {sum(b - a for a, b in ranges) / 1000:.2f}s -> {dst}")
