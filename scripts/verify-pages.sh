#!/usr/bin/env bash
# Run after publishing. Pass the exact expected SHA, or use HEAD.
set -euo pipefail
cd "$(dirname "$0")/.."
rev=$(git rev-parse --verify "${1:-HEAD}^{commit}")
base=https://demiennemoth.github.io/moth-play
dir=$(mktemp -d)
trap 'rm -f "$dir/remote" "$dir/local"; rmdir "$dir"' EXIT
for attempt in {1..30}; do
  status=$(gh api repos/demiennemoth/moth-play/pages/builds/latest --jq '.status+" "+.commit')
  echo "$status"
  if [[ $status == "errored $rev" ]]; then exit 1; fi
  if [[ $status == "built $rev" ]]; then
    match=yes
    for file in core.bin life04/room.bin estate-models.js model-cards.js demienne.js engraving/livery.webp engraving/keyplate.webp engraving/atlas-{2..13}.webp midnight.html midnight-loader.js reliquary.js engraving/repousse.webp engraving/collection.bin engraving/damask.webp engraving/relief.webp woodcut.js woodcut.css theatre.css hollow.js village.js orchard.js intaglio.js atelier.js living.js midnight.js engraving/meadow.jpg midnight-worker.js engraving/leaf-{0..5}.webp; do
      git show "$rev:$file" > "$dir/local"
      if ! curl --max-time 25 -fsSL "$base/$file?v=${rev:0:8}" -o "$dir/remote" || ! cmp -s "$dir/local" "$dir/remote"; then
        echo "Unexpected or unavailable $file"
        match=no
        break
      fi
    done
    if [[ $match == yes ]]; then
      git show "$rev:midnight.html" > "$dir/local"
      if curl --max-time 25 -fsSL "$base/midnight.html" -o "$dir/remote" && cmp -s "$dir/local" "$dir/remote"; then
        echo "Verified $base/midnight.html at $rev"
        exit 0
      fi
      echo "Waiting for canonical URL"
    fi
  fi
  sleep 6
done
exit 1
