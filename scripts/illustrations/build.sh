#!/usr/bin/env bash
# Rebuilds the app's drawings from the ElevenLabs source images in ./source:
#   glyphs   the line icon sheet (gpt-image-2)       -> src/components/app/drawings.ts (traced paths)
#   shield   the shield emblem (gpt-image-2)          -> drawings.ts, then public/*.svg via the brand step below
#   objects  knots and beads (gpt-image-2.5-sunburst) -> public/illustrations/*.webp
#   rosary   the Orthodox cross and Theotokos centrepiece (gpt-image-2.5-sunburst)
# A full-resolution PNG with the same name (glyphs.png and so on) is used in place of the JPEG preview when present.
# Needs Python 3 with Pillow and NumPy. Run from the repo root: bash scripts/illustrations/build.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
python3 "$here/prep.py" "$here/source" "$work"
node "$here/trace.mjs" "$work"
node "$here/gen.mjs" "$work/traced.json" src/components/app/drawings.ts
python3 - "$work" <<'PY'
import sys
from PIL import Image
for n in ['wool-knot','wood-bead','blue-bead','bronze-bead','orthodox-cross','theotokos-centre']:
    Image.open(f'{sys.argv[1]}/{n}.png').save(f'public/illustrations/{n}.webp', quality=88, method=6)
PY
node "$here/brand.mjs"
node scripts/generate-web-icons.mjs
