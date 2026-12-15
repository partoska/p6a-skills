# Authoring a version 1 photo look

For a request such as “give my old car photos a vintage look,” choose a starting point by the visible effect. The [TypeScript declarations](shader-v1.d.ts) give the exact method signatures.

- [Instant film](looks/instax.ts) adds a white frame and event caption.
- [Disposable camera](looks/disposable.ts) combines warm color, grain, a vignette and a date stamp. For faded film, soften its contrast and tune the grain and corners. Omit the stamp when the user wants only a color treatment.
- [Lomo](looks/lomo.ts) adds saturated color and a vignette.
- [Dashcam](looks/dashcam.ts) adds a recording indicator and metadata strip.

If the Partoska shader CLI is available, render the change against a few real samples, including one without EXIF. The [event photo look guide](../references/shader.md) covers the organizer's preview and enabling the result.

A script ("shader") is a TypeScript or plain JavaScript (ES2023) module of
one shape. It runs in a sandbox with **no** `require`, other imports,
`fetch`, `process`, timers, DOM, file system or network. It gets a
Canvas-2D-like `ctx` and draws the output image. Types are removed before
the script runs and are never checked: a type error does not fail a run, a
runtime error does.

## A complete vintage look

For a simple color-only request, this complete shader warms the image and lowers its contrast while keeping the original dimensions.

```ts
import { defineShader } from "@partoska/p6a-shader/v1";

export default defineShader({
  edit(ctx, { image }) {
    ctx.filter = "sepia(45%) saturate(80%) contrast(90%)";
    ctx.drawImage(image, 0, 0);
  },
});
```

## A complete photo frame

When the border should sit outside the photo, use `size` to reserve space before `edit` draws. The [instant-film preset](looks/instax.ts) extends this pattern with a caption.

```ts
import { defineShader } from "@partoska/p6a-shader/v1";

export default defineShader({
  size({ image }) {
    const border = Math.round(image.width * 0.06);
    return { width: image.width + 2 * border, height: image.height + 2 * border };
  },
  edit(ctx, { image }) {
    const border = (ctx.canvas.width - image.width) / 2;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.drawImage(image, border, border);
  },
});
```

## A complete event QR corner

When the event has an invite link, Partoska passes its QR code as the sticker `qr`. Check for it, lay a light panel down, because the code's background is transparent, and scale the code to the photo.

```ts
import { defineShader } from "@partoska/p6a-shader/v1";

export default defineShader({
  edit(ctx, { image, sticker, stickerNames }) {
    ctx.drawImage(image, 0, 0);
    if (!stickerNames.includes("qr")) {
      return;
    }
    const short = Math.min(image.width, image.height);
    const side = Math.round(short * 0.2);
    const x = image.width - side - Math.round(short * 0.03);
    const y = image.height - side - Math.round(short * 0.03);
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.roundRect(x, y, side, side, side * 0.06);
    ctx.fill();
    ctx.drawImage(sticker("qr"), x, y, side, side);
  },
});
```

## Module structure

- **The first statement is the import.** Its path names the script API
  version (`/v1`); a script keeps working the same way for as long as the
  version is supported. Import only `defineShader`, by that name.
- **The script ends up as `export default defineShader({ ... })`**, with an
  object literal of `edit` and, optionally, `size`. Nothing else is
  exported.
- `edit` and `size` can be methods, arrow functions or functions declared
  elsewhere in the script (`edit: draw`). Other top-level code (constants,
  helper functions, types) is fine. The script is strict code, as every
  module is.
- With `@partoska/p6a-shader` installed, an editor types `ctx` and the
  input from the import alone; nothing needs annotating. Type-only imports
  (`import { type ShaderInput } from "@partoska/p6a-shader/v1"`) are fine.

## The input

`edit(ctx, input)` and `size(input)` get the same object:

| Field | What it is |
|---|---|
| `image` | The photo, `{ width, height }`, a `drawImage` source. Already upright (EXIF orientation applied) and possibly downscaled. |
| `meta` | The photo's metadata, frozen. See below. |
| `sticker(name)` | A sticker the app provides, `{ width, height }`, a `drawImage` source. Throws for an unknown name. |
| `stickerNames` | The names `sticker()` accepts. |
| `fontNames` | The font families `ctx.font` accepts: the app's, then `sans-serif`, `serif` and `monospace`. |

### Partoska stickers

| Name | What it is |
|---|---|
| `qr` | The event's QR code for `meta.extra.link`: 512 × 512 px, black rounded modules on a **transparent** background, its 4-module quiet zone included. First in `stickerNames` when the event has a link; absent otherwise. Draw a light panel behind it and scale it with `drawImage(sticker("qr"), x, y, side, side)`; keep `side` at 15% of the photo's shorter side or more so it scans. |

## Globals

| Name | What it is |
|---|---|
| `console.log/info/warn/error/debug` | Go to the run's logs (at most 100 lines of 500 characters). |
| `Math.random()` | Seeded per photo: re-rendering a photo gives the same result. |
| `Intl`, `Date`, `JSON`, typed arrays… | The standard JavaScript built-ins. |

`ctx.canvas` is `{ width, height }` of the output and also a `drawImage`
source (what is drawn so far). New pixel buffers come from
`ctx.createImageData(width, height)`.

## Photo metadata (`meta`)

Read from the photo's EXIF, cleaned and frozen. **Any section but `image` and
`extra` can be `null`** (screenshots, edited and messaging-app photos often
have no EXIF), and so can any field inside one: always use `?.` and a
fallback.

```ts
meta = {
  image:    { originalWidth: 4032, originalHeight: 3024, megapixels: 12.2, format: "jpeg", hasExif: true },
  taken:    { local: "2026-06-14T19:42:10", offset: "+02:00", datetime: "2026-06-14T19:42:10+02:00",
              year: 2026, month: 6, day: 14, hour: 19, minute: 42, second: 10, weekday: 0 }, // 0 = Sunday
  camera:   { make: "Apple", model: "iPhone 15 Pro", lens: "…", software: "17.5" },
  exposure: { exposureTime: 0.004, exposureText: "1/250s", fNumber: 1.78, iso: 80,
              focalLength: 6.765, focalLength35mm: 24, flash: false },
  gps:      { lat: 50.0867611, lon: 14.4266667, altitude: 235.1, speedKmh: 42.5,
              direction: 271.5, directionRef: "true", timeUtc: "2026-06-14T17:42:10Z",
              text: "50.08676° N, 14.42667° E" },  // null unless the app allows location
  author:   { artist: "…", copyright: "…", description: "…" },
  extra:    { event: "…", date: "2026-06-14", link: "https://go.partoska.com/i/…" },
            // Partoska's: the event's name, start date and invite link, each only when known
}
```

`meta.gps.speedKmh` is often missing (many Android phones do not record it):
hide what you cannot show rather than printing `null`.

**Dates:** print the camera's own time, not the server's. Format the
wall-clock value as UTC:

```ts
new Date(meta.taken.local + "Z").toLocaleString("cs-CZ", { timeZone: "UTC", dateStyle: "long", timeStyle: "short" })
// "14. června 2026 v 19:42"
```

or build the text from `meta.taken.year`, `.month`, `.day` and so on.

## `ctx` methods

- Rectangles: `fillRect`, `strokeRect`, `clearRect`, `rect`, `roundRect(x, y, w, h, radii)`
- Paths: `beginPath`, `closePath`, `moveTo`, `lineTo`, `arc`, `arcTo`, `ellipse`,
  `quadraticCurveTo`, `bezierCurveTo`, `fill([fillRule])`, `stroke()`, `clip([fillRule])`
- Transforms: `save`, `restore`, `translate`, `rotate`, `scale`, `transform`,
  `setTransform(a, b, c, d, e, f)`, `resetTransform`
- Lines: `setLineDash(array)`, `getLineDash()`
- Text: `fillText(text, x, y[, maxWidth])`, `strokeText(…)`, `measureText(text)` →
  `{ width, actualBoundingBoxAscent, actualBoundingBoxDescent, actualBoundingBoxLeft, actualBoundingBoxRight }`
- Images: `drawImage(source, dx, dy)`, `drawImage(source, dx, dy, dw, dh)`,
  `drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh)`; the source is `image`, `ctx.canvas` or `sticker(name)`
- Gradients: `createLinearGradient`, `createRadialGradient`, `createConicGradient`, then `.addColorStop(offset, color)`
- Pixels: `getImageData(x, y, w, h)`, `putImageData(imageData, x, y)` (3-argument form only), `createImageData(w, h)`

## `ctx` properties

`fillStyle`, `strokeStyle` (CSS color or gradient), `lineWidth` (≤ 2000),
`lineCap`, `lineJoin`, `miterLimit`, `lineDashOffset`, `globalAlpha`,
`globalCompositeOperation` (all standard modes: `multiply`, `screen`,
`overlay`, `soft-light`, `color`…), `font`, `textAlign`, `textBaseline`,
`shadowBlur` (≤ 100), `shadowColor`, `shadowOffsetX/Y`,
`imageSmoothingEnabled`, `imageSmoothingQuality` and `filter`.

`filter` takes up to 5 space-separated functions: `blur(Npx)` (N ≤ 50, one
blur at most), `grayscale()`, `sepia()`, `invert()`, `opacity()`,
`saturate()`, `brightness()`, `contrast()`, `hue-rotate(Ndeg)`; or `none`. It
applies to the drawing calls that follow: `ctx.filter = "grayscale(100%)";
ctx.drawImage(image, 0, 0)` is the fastest grayscale.

One drawing call cannot use a shadow and a filter together: while `filter`
is not `none`, keep `shadowBlur`, `shadowOffsetX` and `shadowOffsetY` at 0
(set them in `save()` … `restore()` for the shadowed calls).

## Fonts

`font` is `[style] [weight] <size>px <family>[, <family>...]`. For example,
use `"bold 48px DejaVu Sans"` or `"italic 32px DejaVu Serif"`. Every family
must be in `fontNames`; the [drawing reference](../references/shader-api.md)
lists Partoska's. Sizes may be fractional, above 0 and at most 1000px. An
unknown family or a size out of range fails the run with `REJECTED`.

## Not supported

`Path2D`, `createPattern`, `isPointInPath`, `getTransform`, the 7-argument
`putImageData`, `OffscreenCanvas`, `Image`/`new Image()`, async code, timers,
imports other than `defineShader`, and loading anything by URL.

For resource limits and error codes, see the [drawing reference](../references/shader-api.md). Catching an exception for an unsupported operation still leaves the render rejected.

## Good practice

- Size everything relative to the photo: `Math.min(image.width, image.height) * 0.04`,
  never `20`. The same script runs on small previews and on full-size photos.
- For pixel effects, call `getImageData` **once** for the whole image, change
  `data` in place, then call `putImageData` once. An extra full-size copy can
  exceed the memory limit on big photos.
- Prefer `ctx.filter` and `globalCompositeOperation` to pixel loops when they
  can do the job: they are faster.
- Text over a photo must stay readable on any background: give it a shadow,
  an outline (`strokeText`) or a band behind it.
- Read `meta` defensively and leave out what is missing.
