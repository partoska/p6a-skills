# Giving an event's photos a look

An organizer can apply a look to every JPEG in an event. Partoska keeps the uploaded originals. Videos keep their original appearance. Use `event-shader` with the event identifier alone to read the saved look, whether it is enabled, and its rendering progress.

Before writing a new look, read **Start a version 1 shader** in the `shader-api` guide. If the skill includes preset source, open the preset closest to the requested look and adapt its drawing operations. Keep its import, default export and edit arguments. For a new event without a suitable preset or saved look, use the documented module shape.

## Choose a treatment

| Look | Design choices |
| --- | --- |
| Vintage print | For a faded warm print, set a gentle sepia filter with reduced saturation and contrast before drawing the photo. Add grain or a vignette after drawing if the host wants them. |
| Instant film | Give the photo a white border and a deeper lower margin. Put the event name in that margin, measure long names, and leave the margin blank when the name is missing. |
| Disposable camera | Warm the flash colors, add fine grain and darken the corners gently. Set the orange date stamp from the camera's capture date and omit it when that date is unknown. |
| Lomo | Combine saturated, cross-processed color with soft edges and a stronger vignette. Check that the corners still retain detail on an evening shot. |
| Event QR code | Put the event's QR code, the `qr` sticker, on a light panel in a corner or in a frame's margin so guests can scan their way to the gallery. Size it to at least 15 percent of the shorter side and leave it out when the event has no invite link. |
| Dashcam | Use cool contrast, a small recording dot and a readable time strip. Include location only when the organizer wants it visible to guests and the photo supplies it. Leave absent readings out. |

Try portrait and landscape samples and one with no capture details. Use the organizer's **Event administration → Look** preview to check the crop, caption and contrast.

## Save, enable and monitor

1. Read the current state and the number of JPEGs. Saving a new `code` value preserves the existing enabled state. If the look is off, save the design and invite the organizer to preview it. If compilation fails, Partoska returns a line and column and preserves the previous look.
2. Before enabling a look or replacing an active one, explain the effect and get the organizer's confirmation. Each affected JPEG is temporarily hidden from guests until it renders with the current look. At roughly two seconds per photo, a gallery with 150 JPEGs could take about five minutes. New uploads also go through rendering.
3. Use `enabled` to turn a saved look on or off. Read the state again. A successful save validates the module structure. Rendering exercises the drawing operations. If `photos` is zero, report the saved and enabled state and say that no event JPEG has rendered yet. Once a JPEG is available, check `shaded`, `photos`, `failed` and `stopped` for the current look. Report the counts, for example “1 of 1 JPEG rendered, 0 failed.” Describe the visual result only if you have seen it. A pending upload still needs approval in a moderated event.
4. If failures appear, read the grouped error, line and number of affected photos. A failed photo stays hidden from other guests while organizers and moderators can see the plain version. After five failures with no successful renders, Partoska stops trying the look until a new script is saved. During a live event, offer to turn it off so guests can see eligible originals while the organizer tests a correction.

Turning a look off restores the plain photos immediately. While it is on, a guest requesting the original through the gallery receives the rendered version. Restoring an earlier look can reuse its renders for photos that have not since been rendered with another look.
