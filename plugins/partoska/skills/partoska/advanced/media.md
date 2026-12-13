# Media previews and originals

When a gallery shows the user an image but gives the assistant only metadata, check whether this session can retrieve and display a preview. Choose the smallest file that answers the question. Use the shared [photo review guide](../references/review.md) for moderation criteria and decisions.

## Inspect previews

1. Narrow the candidates with `photo-list`. Work with one to five photos at a time and keep each photo identifier paired with its preview.
2. If the session can fetch files and view images, request `photo-link` with `size = thumbnail` for each candidate. Fetch the single-use URLs immediately into a fresh temporary directory with an HTTP client such as `curl`. Check the response and image type before opening each file with the image viewer. A consumed or expired URL requires a fresh link.
3. If the session cannot fetch the URL but can call tools from code, write files and display images, call `photo-gallery` with the event ID, photo ID and `includeData = true` **inside that code environment**. Strip the data URL prefix if present, decode the base64 directly into a temporary image file and open it with the viewer. Keep the encoded payload out of the conversation. A client that already presents the result as a visible image can use that preview directly.
4. Record which photos you actually saw. If neither route provides a visible image, ask the user to attach the relevant photos. An access error can also mean the account cannot view the item. Leave it pending during visual review. Clean up the temporary copies when finished.

When finding someone in a gallery, use context supplied by the user, such as clothing, place or activity. Avoid identifying people across photos by face. For a privacy review, report the photo and the kind of concern without reproducing personal details.

## Export selected photos

Let the user pick in the gallery or work from the requested identifiers. `photo-link` accepts `thumbnail` for a 640-pixel JPEG, `preview` for a screen JPEG with a 1920-pixel short side, or `original` for full quality. An enabled event look affects what Partoska serves as the original. For a file handoff, either pass the fresh one-time link to the user or fetch it yourself and deliver the resulting file. Opening it consumes it.

For several originals, fetch each selected file into the session's workspace and package the files into an archive if requested. For a collage or recap, compose from the selected local images. Use originals for print and screen previews when their resolution is sufficient. If the session cannot retrieve the images, use photos the host attaches or supply a layout with marked photo placeholders.

## Make a reusable design

Follow the [event design guide](../references/design.md) for photo selection, card themes and layout. Embed the actual QR artwork from `event-browse` in a sign, page or slide. For a standalone QR file, `event-qr-link` provides PNG by default or SVG on request. The invitation is reusable. The file links for photos, cards and QR artwork expire after one use and cannot serve as embedded assets.

Use the destination to choose a deliverable. A printable poster or table stand benefits from vector artwork and PDF. For an editable sign, deliver SVG. A lobby page can embed the resized photos and QR in self-contained HTML. A projector slide usually needs a wide layout and a QR guests can scan from the back row. For an existing deck, match its dimensions and use a slide format the session can produce. Check that the final file opens with its images and QR in place.
