"""Decode a local film and make a timestamped contact sheet without modifying it."""
import argparse
import io
import json
import math
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("seconds", nargs="?")
    args = parser.parse_args()
    src = str(args.video.resolve(strict=True))
    if args.output.exists() or args.output.suffix.lower() not in (".jpg", ".png"):
        parser.error("Choose a new .jpg or .png file")
    meta = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_format",
                "-show_streams",
                "-of",
                "json",
                src,
            ]
        )
    )
    video = next(s for s in meta["streams"] if s["codec_type"] == "video")
    duration = float(meta["format"]["duration"])
    audio = next((s for s in meta["streams"] if s["codec_type"] == "audio"), None)
    print(
        duration,
        video["width"],
        video["height"],
        video["avg_frame_rate"],
        video.get("nb_frames"),
        audio and (audio["codec_name"], audio["channels"]),
    )
    times = (
        [float(x) for x in args.seconds.split(",")]
        if args.seconds
        else [duration * (i + 0.5) / 10 for i in range(10)]
    )
    if len(times) > 60 or not all(0 <= t < duration for t in times):
        parser.error("Use 1–60 timestamps within the video")
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-nostats",
        "-xerror",
        "-i",
        src,
        "-map",
        "0:v:0",
        "-map",
        "0:a:0?",
    ]
    if audio:
        cmd.extend(["-af", "ebur128=peak=true"])
    log = subprocess.run(cmd + ["-f", "null", "-"], stderr=subprocess.PIPE)
    if log.returncode:
        raise RuntimeError(log.stderr[-1024:])
    if audio:
        print(log.stderr.decode(errors="replace").split("Summary:")[-1][-490:])
    w = 540 if video["width"] >= video["height"] else 320
    h = round(w * video["height"] / video["width"])
    result = Image.new("RGB", (2 * w, (h + 22) * math.ceil(len(times) / 2)), "#19191a")
    draw = ImageDraw.Draw(result)
    for i, t in enumerate(times):
        raw = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-ss",
                str(t),
                "-i",
                src,
                "-frames:v",
                "1",
                "-vf",
                f"scale={w}:{h}:flags=lanczos",
                "-f",
                "image2pipe",
                "-vcodec",
                "png",
                "-",
            ]
        )
        x, y = (i % 2) * w, (i // 2) * (h + 22)
        result.paste(Image.open(io.BytesIO(raw)), (x, y))
        draw.text((x + 7, y + h + 3), f"{t:.2f} s", fill="#ffffff")
    with args.output.open("xb") as stream:
        result.save(
            stream,
            format="PNG" if args.output.suffix.lower() == ".png" else "JPEG",
            quality=95,
        )


if __name__ == "__main__":
    main()
