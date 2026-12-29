#!/usr/bin/env bash
# Renders the animated QA tip cards in card.html into 1080x1350 GIFs.
# Usage: tools/qa-cards/build.sh <card-key> <output-name> <item-count>
#   e.g. tools/qa-cards/build.sh api api-test-checklist 6
# Needs Google Chrome and ffmpeg. Output: assets/qa/<name>.gif and assets/qa/thumbs/<name>.jpg
set -euo pipefail
key=$1 name=$2 n=$3
root=$(cd "$(dirname "$0")/../.." && pwd)
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
work=$(mktemp -d)
port=8790
(cd "$root" && python3 -m http.server $port >/dev/null 2>&1) & server=$!
trap 'kill $server 2>/dev/null; wait $server 2>/dev/null || true; rm -rf "$work"' EXIT
sleep 1
# Timeline must match START/GAP/DUR in card.html
total=$((300 + n * 420 + 520 + 125))
list="$work/list.txt"; : > "$list"
i=0
for ((t = 0; t <= total; t += 125)); do
  f=$(printf "%s/f_%03d.png" "$work" $i)
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=1080,1350 \
    --virtual-time-budget=2500 --screenshot="$f" \
    "http://localhost:$port/tools/qa-cards/card.html?card=$key&t=$t" 2>/dev/null
  printf "file '%s'\nduration 0.125\n" "$f" >> "$list"
  last=$f; i=$((i + 1))
done
# Hold the finished frame for 3 seconds before looping
printf "file '%s'\nduration 3.0\nfile '%s'\n" "$last" "$last" >> "$list"
ffmpeg -v error -y -f concat -safe 0 -i "$list" \
  -vf "split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  -loop 0 "$root/assets/qa/$name.gif"
sips -s format jpeg -s formatOptions 80 -Z 420 "$last" --out "$root/assets/qa/thumbs/$name.jpg" >/dev/null
echo "Wrote assets/qa/$name.gif"
