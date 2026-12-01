"""Face track + speaker cut-out for Reel Studio (CPU only, MediaPipe).

usage: python3 analyze.py <job_dir> [--no-matte]

Reads  <job_dir>/clip.mp4   (normalised 1080x1920 clip from prepare.sh)
Writes <job_dir>/face.json  {"fps": 10, "points": [{"t","x","y","w"}...]}  (normalised 0..1)
       <job_dir>/fg.webm    speaker only, transparent background (VP9 + alpha)
"""
import json
import os
import subprocess
import sys

import cv2
import mediapipe as mp
import numpy as np

job = sys.argv[1]
matte = "--no-matte" not in sys.argv
cache = os.environ.get("REEL_STUDIO_CACHE", os.path.expanduser("~/.cache/reel-studio"))
clip = os.path.join(job, "clip.mp4")

BaseOptions = mp.tasks.BaseOptions
vision = mp.tasks.vision

face_det = vision.FaceDetector.create_from_options(
    vision.FaceDetectorOptions(
        base_options=BaseOptions(model_asset_path=os.path.join(cache, "models", "face.tflite")),
        running_mode=vision.RunningMode.VIDEO,
        min_detection_confidence=0.4,
    )
)
segmenter = None
if matte:
    segmenter = vision.ImageSegmenter.create_from_options(
        vision.ImageSegmenterOptions(
            base_options=BaseOptions(model_asset_path=os.path.join(cache, "models", "selfie_multiclass.tflite")),
            running_mode=vision.RunningMode.VIDEO,
            output_confidence_masks=True,
            output_category_mask=False,
        )
    )

cap = cv2.VideoCapture(clip)
fps = cap.get(cv2.CAP_PROP_FPS) or 30
W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
step = max(1, round(fps / 10))

mask_path = os.path.join(job, "mask.mkv")
mask_proc = None
if matte:
    mask_proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W//2}x{H//2}",
         "-r", str(fps), "-i", "-", "-c:v", "ffv1", mask_path],
        stdin=subprocess.PIPE,
    )

points = []
prev = None
last_face = {"x": 0.5, "y": 0.33, "w": 0.3}
i = 0
while True:
    ok, frame = cap.read()
    if not ok:
        break
    ts = int(i * 1000 / fps)
    small = cv2.resize(frame, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
    img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

    if i % step == 0:
        res = face_det.detect_for_video(img, ts)
        if res.detections:
            d = max(res.detections, key=lambda d: d.bounding_box.width * d.bounding_box.height)
            b = d.bounding_box
            sw, sh = W // 2, H // 2
            last_face = {
                "x": round((b.origin_x + b.width / 2) / sw, 4),
                "y": round((b.origin_y + b.height / 2) / sh, 4),
                "w": round(b.width / sw, 4),
            }
        points.append({"t": ts, **last_face})

    if segmenter is not None:
        seg = segmenter.segment_for_video(img, ts)
        bg = seg.confidence_masks[0].numpy_view()  # category 0 = background
        fg = np.clip(1.0 - bg, 0, 1).astype(np.float32)
        if prev is not None:
            fg = 0.65 * fg + 0.35 * prev  # temporal smoothing against flicker
        prev = fg
        m = cv2.GaussianBlur(fg, (0, 0), 1.2)
        m = np.clip((m - 0.35) / 0.4, 0, 1)  # tighten the edge
        mask_proc.stdin.write((m * 255).astype(np.uint8).tobytes())
    i += 1

cap.release()
face_det.close()
if segmenter is not None:
    segmenter.close()
with open(os.path.join(job, "face.json"), "w") as f:
    json.dump({"fps": fps / step, "points": points}, f)
print(f"face track: {len(points)} points")

if mask_proc is not None:
    mask_proc.stdin.close()
    mask_proc.wait()
    out = os.path.join(job, "fg.webm")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", clip, "-i", mask_path, "-filter_complex",
         f"[1:v]scale={W}:{H}:flags=bicubic,format=gray[m];[0:v]format=yuva420p[v];[v][m]alphamerge,format=yuva420p",
         "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "5M", "-deadline", "realtime",
         "-cpu-used", "8", "-row-mt", "1", "-auto-alt-ref", "0", out],
        check=True,
    )
    os.remove(mask_path)
    print(f"cut-out: {out}")
