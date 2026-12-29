# Sprite sheets

The sprite PNGs are not present in this repository yet. Add clean transparent
sprite sheets named `samoon.png`, `ramoon.png`, and
`dark-shadow-apex-moon.png`. Each sheet is sliced as a grid with five columns
and five rows by the CSS sprite fallback path. For canvas animation, pass exact
per-state `frameWidth`, `frameHeight`, `frames`, `fps`, and `loop` values to
`createSpriteAnimator`; row positions may also be supplied as `row`.

No frame dimensions are guessed here because the source artwork has not been
provided. Keep artwork on transparent pixels without baked-in checkerboards,
backgrounds, or credit text.
