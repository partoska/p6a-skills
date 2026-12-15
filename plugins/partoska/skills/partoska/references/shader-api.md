# Photo look drawing reference

## Start a version 1 shader

1. Begin the module with `import { defineShader } from "@partoska/p6a-shader/v1"`. Use `export default defineShader({ ... })` with one object literal containing the required `edit` method. Passing a bare function to `defineShader` fails the save check.
2. Write the method as `edit(ctx, { image })`. The first argument is the drawing context. The second is a bundle holding the actual photo in its `image` field. Use `edit(ctx, { image, meta })` if you also need capture details. Get the source width and height from `image`.
3. The default canvas matches the upright photo and starts transparent. For a photo-sized look, call `drawImage(image, 0, 0)` on `ctx`. Pass the supplied image itself as the first argument. For example, to make a vintage print, set the context's `filter` to `sepia(45%) saturate(80%) contrast(90%)` immediately before this draw. For grain, read the pixels after the draw, adjust the buffer and write it back once.

Only add the optional `size` method when the output needs different dimensions, such as a frame. It receives the input bundle directly as `size({ image })`.

## Inputs and captions

| Input | What a look can use |
| --- | --- |
| `image` | Upright photo, width and height. The longest side supplied by Partoska is at most 4096 pixels. Size borders, corner marks and type relative to the shorter side so the preview and full photo match. |
| `meta` | Read-only photo details. The image section includes original dimensions and format. The event extras can supply the event name, start date and the event's invite link when known. |
| Capture details | The taken section may contain the camera's local date and time. Camera and exposure details can include model, lens, shutter speed and ISO. Screenshots and edited photos often have none of these. |
| Location and author | Coordinates, altitude, speed and author details are optional. Omit missing fields and use location captions only when they belong in the guest-facing design. |
| Stickers | When the event has an invite link, `stickerNames` starts with `qr`, the event's QR code for that link. It is a 512 by 512 PNG of black modules on a transparent background, quiet zone included. Check `stickerNames.includes("qr")` before calling `sticker("qr")`, draw a light panel behind it and scale it with `drawImage(sticker("qr"), x, y, side, side)`. A side of at least 15 percent of the shorter photo side keeps it scannable. |

For a camera stamp, use the camera's own clock. Avoid shifting it to the viewer's time zone. If the design instead calls for the event date, use the event extra and label it accordingly. Random values are seeded per photo, so the same photo and look reproduce the same grain.

## Drawing operations

| Need | Supported approach |
| --- | --- |
| Frame or crop | `drawImage` can place, scale or crop the source. Use `fillRect` for a border background and draw the photo into the inner rectangle. |
| Paths and transforms | Use paths, curves, arcs, fills, strokes and clipping. Pair `save` and `restore` around a transform, clip or overlay so it affects only the intended layer. |
| Color and light | Linear, radial and conic gradients are available. Blend modes include multiply, screen and soft light. Filters include grayscale, sepia, saturation, contrast, blur and hue rotation, up to five functions with one blur at most. Apply a filter before drawing the layer it should affect. One drawing call cannot use a filter and a shadow together: reset the shadow while a filter is set. |
| Type | `measureText` returns width and bounds. Measure captions before placement. Use an outline or a solid band for legibility on mixed backgrounds. |
| Grain and pixel effects | For a custom effect, read the pixels once with `getImageData`, change that buffer in place and write it once with `putImageData`. One full buffer for a 12 megapixel image takes about 48 MB. |

Partoska supplies DejaVu Sans and DejaVu Sans Mono in regular and bold, and DejaVu Serif in regular and italic. The generic sans-serif, serif and monospace families are also available. `fontNames` lists every accepted family. An unavailable typeface, or a size above 1000 pixels, fails the render.

## Limits and failure reports

Each photo has a 15-second time limit, checked between drawing calls, and 512 MB of memory. A look can contain up to 64 KB of source. The default drawing budget is 20,000 operations, 1,000 segments in one path, 50 combined pixel reads and writes, and 500 characters per text call. The renderer allows a canvas up to 8192 pixels on its longest side and up to 64 megapixels. Partoska saves the finished JPEG with a longest side of at most 4096 pixels.

| Report | What to check |
| --- | --- |
| `INVALID_SCRIPT` when saving | Check the version 1 import and the default export. If the definition is a bare callback, put the drawing body in the object's `edit` method. |
| `SCRIPT_ERROR` | Inspect the reported line and message. A missing capture field or an unavailable font can explain a failure on one photo. |
| `TIMEOUT` or `MEMORY` | Reduce full-image passes and duplicate buffers. A filter or blend can often replace a pixel loop. |
| `REJECTED` with “drawImage: unknown image” when rendering | Inspect the first argument to `drawImage`. Passing the entire input bundle can pass the save check and fail on the first JPEG. Extract `image` in the edit arguments and draw that exact object. The context's own canvas and a supplied sticker are also valid sources. Filters and blending can stay in place when correcting the source. |
| Other `REJECTED` errors | Read the reported operation and use a supported drawing operation or argument. |
| `BAD_INPUT` | The renderer could not use that photo. Check whether other photos rendered successfully before changing the look. |

Use the `shader` guide to preview a correction and see how a change will affect guests.
