# A Windy Day

**Living Sketches — Week 8** · four drawings on paper, brought to life in p5.js.

A paper plane glides, a kite tugs at the wind, a fish swims in the pond and a small balloon drifts above the grass. Move the mouse to make wind; click for a gust.

![A Windy Day](assets/preview/scene.png)

## Controls

| Action | What happens |
| --- | --- |
| Move the mouse | The wind changes direction; grass, clouds, kite, plane, balloon and fish respond |
| Click / tap | A gust spins the plane, tugs the kite, sways the balloon and makes the fish jump |
| Wait | The wind breathes on its own; the fish jumps now and then |

## How it meets the brief

| Requirement | Where it lives |
| --- | --- |
| At least two hand-drawn objects | paper plane, kite, fish, balloon |
| A sequence of hand-drawn frames for each | plane 4, kite 4, fish 3 (+ 1 ripple), balloon 4 |
| Frames stored in arrays | `planeFrames[]`, `kiteFrames[]`, `fishFrames[]`, `balloonFrames[]`, `rippleFrame` |
| Objects have x / y | each object keeps its own `x`, `y`, `angle`, `frame` |
| Movement or interaction | wind from the mouse, gust on click, fish jump, kite and flower sway |
| p5.js | p5 **2.4.0**, bundled in `lib/` |

The sixteen frames come from four A4 sheets, one drawing per corner. Each sheet was scanned, cleaned to a transparent PNG, and normalised to a 900 × 900 canvas so the frames can be swapped without the drawing jumping.

## Run

The sketch loads PNGs with `loadImage()`, so it needs a local server:

```bash
cd living-sketches
python3 -m http.server 8000
```

Open <http://localhost:8000>. In VS Code, the **Live Server** extension works too.

## Files

```
living-sketches/
├── index.html
├── style.css
├── sketch.js              // the whole sketch, commented
├── lib/p5.min.js          // p5 2.4.0, offline
├── assets/
│   ├── drawings/          // 16 cleaned scans + ripple
│   └── preview/
│       ├── scene.png
│       └── favicon.png
└── README.md / BLOG.md
```

## How the animation works

`setup()` is `async` and waits for all sixteen images with `Promise.all`. The frames are split into arrays.

- The **plane** follows a slow lissajous path; its frame index comes from time, its angle from the path direction, and a click adds a full spin.
- The **kite** leans with `wind`, bobs on a sine, and cycles its four drawings (frame 2 is skipped — it is a different, much more foreshortened view).
- The **fish** swims back and forth in the pond using three frames; every few seconds, or on a gust, it jumps and leaves the ripple drawing on the water.
- The **balloon** changes frame with the wind strength: calm air is the long string, a gust pulls it shorter.
- **Wind** is a single number eased from the pointer's x position. Grass, clouds, the kite and the balloon all read it, so one gesture moves the whole scene.
- The background (sky, hills, meadow, pond, reeds) is painted once into a `p5.Graphics` buffer; only the grass, clouds and characters are live, which keeps it at 60 fps.

## Publishing

The sketch is ready for GitHub Pages: everything is static and all paths are relative. Push the folder to a repository, enable **Settings → Pages → main / (root)**, and open `https://<user>.github.io/living-sketches/`.

## Credits

p5.js 2.4.0 · drawings by me, cleaned and registered in Python · type: Iowan Old Style / Palatino / Georgia.
