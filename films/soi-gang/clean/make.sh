#!/bin/bash
# Makes clean/out/film.mp4 (renderer and sound are shared with ../egg)
DIR="$(cd "$(dirname "$0")" && pwd)" exec "$(dirname "$0")/../egg/make.sh" "$@"
