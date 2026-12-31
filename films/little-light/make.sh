#!/bin/bash
# bash make.sh [shots, e.g. 5,9]   -> out/little-light.mp4   (needs node + playwright with chromium, ffmpeg, python with numpy)
set -e; cd "$(dirname "$0")"; mkdir -p out
node render.mjs all $1; ${PYTHON:-python3} sound.py
ffmpeg -v error -y -i tmp/picture.mp4 -i tmp/mix.wav -c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/little-light.mp4
