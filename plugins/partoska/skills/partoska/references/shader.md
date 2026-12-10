# Photo Look (Shader)

A Partoska event can have a **photo look**: a script that Partoska runs on every JPEG photo of the event — an instant-film frame with the event's name, an orange date stamp, a lomo or dashcam look. Guests then see the photos with the look. Videos are never changed, and the uploaded originals are kept: turning the look off shows the plain photos again at once.

The script is a **Partoska Shader script**: TypeScript (not GLSL) against the `@partoska/p6a-shader` v1 API, drawing on a Canvas-2D-like context. Only event admins can read or change it.

Read these before writing a script:

- `references/shader-api.md` — the script API: the shape, the input (`image`, `meta`), every `ctx` method and property, limits, errors, good practice.
- `references/shader-v1.d.ts` — the exact types.
- `references/looks/` — the four looks the Partoska app offers, ready to use or to start from:
  - `instax.ts` — a white instant-film card with the event name below the photo
  - `disposable.ts` — warm flash colors, grain, darker corners and an orange date stamp
  - `lomo.ts` — saturated, cross-processed colors, soft edges and a heavy vignette
  - `dashcam.ts` — a cool, contrasty frame with a recording dot and a strip of date, time and GPS

Start from the look closest to what the user wants rather than from nothing, and keep what already works in it.

## What Partoska Gives a Script

- **Fonts:** `DejaVu Sans` (regular, bold), `DejaVu Sans Mono` (regular, bold), `DejaVu Serif` (regular, italic), plus `sans-serif`, `serif` and `monospace`. Any other family fails the photo.
- **`meta.extra`:** `event` (the event's name), `date` (the event's start, `YYYY-MM-DD`) and `place` (its city), each only when known — read them with a fallback.
- **`meta.gps`** is given when the photo has it. `meta.taken` is the camera's own time; many photos (screenshots, messaging apps) have no EXIF at all.
- **The photo** is upright and at most 4096 px on its longest side. A `size()` larger than the photo is fine; the result is saved as a JPEG of at most 4096 px.
- **Limits:** 15 seconds and 512 MB per photo, 64 KB of script. No stickers yet (`stickerNames` is empty).
- **`Math.random()`** is seeded with the photo, so a photo renders the same way every time.

## What Guests See

While the look is on, a guest sees a photo only once the current script has rendered it — about 2 seconds a photo, after each upload too:

- **Saving a different script while the look is on hides every photo from guests until it is rendered again.** For an event with many photos that takes a while (photos × 2 s).
- A photo the script fails on stays hidden from guests; admins and moderators still see it plain. After the script fails on 5 photos without rendering any, Partoska stops trying it (`stopped`) until a new script is saved.
- The uploader sees their own photo as "processing" until it is rendered.
- Downloads of the original give the rendered photo while the look is on.
- Turning the look off shows every plain photo at once — use it when a look goes wrong during a live event.
- Saving a script the event had before reuses that script; its renders are reused only where no other script has rendered the photo since.

## The Tool

`event-shader` reads and changes the look:

| Arguments besides `id` | What it does |
| --- | --- |
| none (or `code` and `enabled` both `null`) | Reads the look |
| `code` | Saves a new script; the look stays on or off as it was |
| `enabled: true` / `false` | Turns the look on or off; on needs a saved script |
| `code` and `enabled: true` | Saves the script and turns the look on in one step |

Every call returns the whole look: `enabled`, `shader` (`id`, `version`, `code`, `created`, or `null`), `progress` (`photos`, `shaded`, `failed`, `stopped`; JPEG photos only), `errors` (grouped: `code`, `message`, `line`, `photos`) and `extra` (what the script gets as `meta.extra` for this event). A script that does not compile is refused with the line and column of the problem, and nothing changes.

## Workflow: Give an Event a Look

1. **Read the look** (`event-shader` with only `id`). Note whether it is on, how many photos there are, and any errors.
2. **Write the script.** Start from `references/looks/` and follow `references/shader-api.md`. Size everything relative to the photo, read `meta` with `?.` and fallbacks, and keep text readable on any background. If the `p6a-shader` CLI is available, render the script on a few real photos and look at them before saving (see the `p6a-shader` skill); otherwise say the look is untested.
3. **Save it while the look is off when you can** (`code`): saving is then harmless, and a script that does not compile is refused with its line — fix it and save again.
4. **Let the user check it.** The app shows the saved script on sample photos with this event's name, date and place: **Event administration → Look**. Offer that before turning the look on.
5. **Before turning it on — or saving over a look that is on — ask the user**, and tell them what happens: guests will not see the event's photos until each is rendered, about `photos × 2` seconds in all. Then turn it on (`enabled: true`, or `code` with `enabled: true` for both at once).
6. **Follow the progress** by reading again: `shaded` grows towards `photos`. If `failed` grows, read `errors` (message and line), fix the script and save it again. If guests are waiting and the fix takes time, turn the look off (`enabled: false`) first.

Never turn on or change the look of an event that is happening right now without the user's clear yes.
