# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools", "brotli"]
# ///
"""Write the glyph widths of Lato Regular to src/lib/lato-widths.json.

The card length tests (src/lib/card-text.ts) estimate how wide a text renders
from these widths. Run this again when the site's Lato files change:

    uv run scripts/lato-widths.py

Widths are in em (multiply by the font size in px). Characters outside the
table count as wide as "W" in the tests.
"""

import json
from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "src/fonts/lato/lato-latin-400-normal.woff2"
OUT = ROOT / "src/lib/lato-widths.json"

# Basic Latin, Latin-1 and the punctuation used in the data files
RANGES = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2026), (0x2122, 0x2122)]

font = TTFont(FONT)
units = font["head"].unitsPerEm
cmap = font.getBestCmap()
metrics = font["hmtx"]
widths = {
    chr(code): round(metrics[cmap[code]][0] / units, 4)
    for start, end in RANGES
    for code in range(start, end + 1)
    if code in cmap
}
OUT.write_text(
    json.dumps(widths, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
)
print(f"{len(widths)} widths written to {OUT.relative_to(ROOT)}")
