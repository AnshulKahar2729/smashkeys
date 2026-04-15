#!/usr/bin/env bash
# Downloads Mechvibes keyboard sound packs (MIT licensed) into public/sounds/
# Run once from the project root: bash scripts/download-sounds.sh

set -e

BASE="https://raw.githubusercontent.com/hainguyents13/mechvibes/main/src/audio"
OUT="public/sounds"

download_pack() {
  local profile="$1"
  local pack="$2"
  local dir="$OUT/$profile"
  mkdir -p "$dir"
  echo "⬇  $profile ← $pack"
  curl -fsSL "$BASE/$pack/sound.ogg" -o "$dir/sound.ogg"
  curl -fsSL "$BASE/$pack/config.json" -o "$dir/config.json"
  echo "   ✓ sound.ogg + config.json"
}

download_pack "mx-blue"         "cherrymx-blue-abs"
download_pack "mx-brown"        "cherrymx-brown-abs"
download_pack "topre"           "topre-purple-hybrid-pbt"
download_pack "typewriter"      "cherrymx-black-abs"
download_pack "mx-red"          "cherrymx-red-abs"
download_pack "buckling-spring" "cherrymx-blue-pbt"

echo ""
echo "✅ All sound packs downloaded to public/sounds/"
