# Photo look drawing reference

Partoska's version 1 renderer draws each JPEG on a fresh canvas. When adapting a look in the organizer's editor, preserve its version 1 declaration with `defineShader`. The optional `size` function chooses the output width and height before drawing. The required `edit` function draws the result. The default canvas matches the upright input image and starts transparent. Draw the photo explicitly, leaving space around it if the design includes a frame.

## Inputs and captions

| Input | What a look can use |
| --- | --- |
| `image` | Upright photo, width and height. The longest side supplied by Partoska is at most 4096 pixels. Size borders, corner marks and type relative to the shorter side so the preview and full photo match. |
| `meta` | Read-only photo details. The image section includes original dimensions and format. The event extras can supply the event name, start date and city when known. |
| Capture details | The taken section may contain the camera's local date and time. Camera and exposure details can include model, lens, shutter speed and ISO. Screenshots and edited photos often have none of these. |
| Location and author | Coordinates, altitude, speed and author details are optional. Omit missing fields and use location captions only when they belong in the guest-facing design. |
| Stickers | The drawing interface exposes `stickerNames` and `sticker`. Partoska currently supplies an empty sticker list. |

For a camera stamp, use the camera's own clock. Avoid shifting it to the viewer's time zone. If the design instead calls for the event date, use the event extra and label it accordingly. Random values are seeded per photo, so the same photo and look reproduce the same grain.

## Drawing operations

| Need | Supported approach |
| --- | --- |
| Frame or crop | `drawImage` can place, scale or crop the source. Use `fillRect` for a border background and draw the photo into the inner rectangle. |
| Paths and transforms | Use paths, curves, arcs, fills, strokes and clipping. Pair `save` and `restore` around a transform, clip or overlay so it affects only the intended layer. |
| Color and light | Linear, radial and conic gradients are available. Blend modes include multiply, screen and soft light. Filters include grayscale, sepia, saturation, contrast, blur and hue rotation. Apply a filter before drawing the layer it should affect. |
| Type | `measureText` returns width and bounds. Measure captions before placement. Use an outline or a solid band for legibility on mixed backgrounds. |
| Grain and pixel effects | For a custom effect, read the pixels once with `getImageData`, change that buffer in place and write it once with `putImageData`. One full buffer for a 12 megapixel image takes about 48 MB. |

Partoska supplies DejaVu Sans and DejaVu Sans Mono in regular and bold, and DejaVu Serif in regular and italic. The generic sans-serif, serif and monospace families are also available. An unavailable typeface fails the render.

## Limits and failure reports

Each photo has a 15-second time limit and 512 MB of memory. A look can contain up to 64 KB of source. The default drawing budget is 20,000 operations, 50 combined pixel reads and writes, and 500 characters per text call. The renderer allows a canvas up to 8192 pixels on its longest side and up to 64 megapixels. Partoska saves the finished JPEG with a longest side of at most 4096 pixels.

| Report | What to check |
| --- | --- |
| `INVALID_SCRIPT` | Check the version declaration, syntax and required drawing function. |
| `SCRIPT_ERROR` | Inspect the reported line and message. A missing capture field or an unavailable font can explain a failure on one photo. |
| `TIMEOUT` or `MEMORY` | Reduce full-image passes and duplicate buffers. A filter or blend can often replace a pixel loop. |
| `REJECTED` | The renderer reports an unsupported operation. Use one of its supported drawing operations instead. |
| `BAD_INPUT` | The renderer could not use that photo. Check whether other photos rendered successfully before changing the look. |

Use the [event photo look guide](shader.md) to preview a correction and see how a change will affect guests.
