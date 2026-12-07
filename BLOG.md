# A Windy Day — process & reflections

For the Living Sketches project I drew four things on paper — a paper plane, a kite, a fish and a balloon — and made a small landscape where they all move in the same wind. Moving the mouse changes the wind; clicking sends a gust that spins the plane, pulls the kite and makes the fish jump.

## Making the frames

Each of the four A4 sheets held one subject in each corner, four variations per object. After scanning, I cropped every drawing, removed the paper to transparency and placed it on a 900 × 900 canvas. The plane, fish and balloon are anchored at their centres; the kite at its top vertex, so its long tail can change without moving the body.

Sixteen frames in total: four for the plane, four for the kite, three for the fish plus one ripple drawing, and four for the balloon. The kite's second drawing is a much more foreshortened view, so the animation skips it — otherwise the kite appears to fold in half for one frame.

## The code

`setup()` is `async`; it loads all sixteen files with `Promise.all`, then splits the result into arrays. A frame is just an index:

```js
image(kiteFrames[index], …);
```

The plane's index comes from time, the fish's from its swim cycle, the balloon's from how hard the wind is blowing. Wind itself is one number eased from the pointer's x position, and everything — grass, clouds, kite, balloon — reads it, so the scene feels like one weather rather than four separate loops.

The gust is the interaction I am happiest with. It adds a burst to the wind, starts a full rotation on the plane, tugs the kite and triggers the fish's jump. The fish leaves the ripple drawing on the pond, which is the fourth fish frame used as an effect rather than a body.

## Reflection

### What are the benefits of using arrays in this exercise?

An array turns a sequence into data. Instead of four variables per object and a chain of `if`s, there is one list and one index, and the index can be produced by anything — time, speed, wind, a jump timer. Adding a fifth drawing to the balloon is one more file and one more slot; the drawing code does not change.

Arrays also made the shared wind possible. The four objects have different frame counts and different rules, but they all store their frames the same way, so the update and draw code has the same shape for each. And because the index is separated from the drawing, I could skip the kite's awkward frame by changing one lookup table rather than rewriting the kite.

The cost is memory and index discipline: every frame is a full image, and an index that runs past the end draws nothing. Using `% array.length` and clamping the fish's jump progress keeps that safe.

### What are the key differences between using external media and drawing with p5.js basic shapes?

Shapes are resolution-independent and parametric: a circle can change size, colour and position every frame, and the file stays tiny. A scanned drawing carries the pressure of the pen and the grain of the paper — the things that make it feel made by a person. That is why the four characters are images while the sky, hills, pond and grass are code.

The trade-offs run both ways. A PNG has a fixed resolution and needs loading, cleaning and registering; a shape can be recoloured or reshaped with a variable. A shape can react geometrically to the mouse; an image can only be moved, rotated, scaled or tinted. Media also brings its own history: the wobble of a hand is not something a `bezier()` easily fakes.

### Is it possible to create generative art with pre-recorded audio or pre-defined images?

Yes. Generativity is in the rules that choose and transform the material, not in whether the material was made on the spot. A fixed set of images can produce endless compositions if frame, order, scale, rotation, tint, position and timing are driven by noise, rules or interaction.

This sketch is a small example: four drawings per object, but the wind, the plane's path and the fish's jumps are never the same twice. The vocabulary is fixed; the sentence is not. Playing the frames in a fixed loop would be animation, not generative art — the difference is whether the system is making choices.

The limits are real: a small set of drawings starts to repeat, and every extra frame costs memory and load time. But those are constraints to compose with. Most of the work I like is built from a small library of marks or sounds and a set of rules for putting them together.

## Next

- Record a small gust sound and play it on the click.
- Give the balloon a proper string tied to the fence, so it pulls against the wind.
- Try a night version, with the same drawings lit by a lamp.

---

*Built with p5.js 2.4.0. Drawings scanned from paper; cleaned and aligned in Python.*
