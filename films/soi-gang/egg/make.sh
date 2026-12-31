#!/bin/bash
# Makes out/film.mp4. Needs node with playwright, ffmpeg, and python with numpy and scipy (PY=path to use another python)
set -e; H="$(cd "$(dirname "$0")" && pwd)"; export DIR="${DIR:-$H}"; cd "$DIR"; mkdir -p tmp out; [ "$1" = sound ] || node "$H/render.mjs" all; ${PY:-python3} "$H/sound.py"   # "./make.sh sound" keeps the picture
L=$(ffmpeg -hide_banner -i tmp/sound.wav -af loudnorm=I=-15:TP=-2.5:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); v() { echo "$L" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -v error -y -i tmp/picture.mp4 -i tmp/sound.wav -af "loudnorm=I=-15:TP=-2.5:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset),aresample=48000" -c:v libx264 -preset slow -crf 23 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -t 15 -movflags +faststart out/film.mp4
