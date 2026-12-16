# MCP tool arguments

Connect the Partoska MCP server at `https://api.partoska.com/mcp/v1` through the host's OAuth flow. If the tools already exist under a client-specific prefix, match their trailing names. Check the connected tool's schema for its exact inputs and returned fields. Keep passwords and tokens out of chat and files.

## Event settings and access

- `event-query` returns the invitation in `url`, role flags, public and moderated state, counts and upload dates. `event-create` returns the new event record.
- `event-join` takes the supplied code or full invitation as `invite`. Use the event ID from the result for further calls. For a private event, if both `isAdmin` and `isContributor` are false, joining has left an access request pending.
- `event-update` accepts `name`, `description`, `public`, `moderated`, `from`, `to` and `favorite`. Send only the fields requested. A guest can star an event with `favorite`. The other changes require admin access. Descriptions can contain up to 1,000 characters after trimming. An empty string clears the description. The response contains the event ID.
- `event-trusted` requires admin access. Omit `guests`, pass null or pass an empty list to read the current rules. Pass only new entries to add them. To remove rules, pass their exact normalized entries with `remove = true`. To clear the list, read it first and remove the returned entries. Removing a domain leaves separately listed addresses in place.
- Trust entries can be email addresses or domains such as `example.com`, `@example.com` and `*@example.com`. Matching ignores case and a domain covers only that domain. Entries can be up to 128 characters each. A request can contain up to 200 entries and the saved list can contain up to 200 unique entries. The response gives the normalized, sorted list. See the [skill guide](../SKILL.md) for the effect on pending and existing guests.

## Galleries and uploads

The photo tools, including `photo-gallery-app` and `photo-upload-app`, require guest access on a public event and contributor access on a private one. In `photo-gallery`, `isFavorite` and `favorites` describe the photo. `isEventFavorite` and `eventFavorites` describe the event. For guest browsing, open `photo-gallery-app` and let the widget handle navigation. Its `photo` is optional and defaults to the first photo.

`photo-upload-app` opens the upload control for an event `id` and uploads nothing itself. With just an `id`, `photo-upload` returns event context, `allowVideo`, `quota` and a null `photo`. Its `previous` and `next` fields navigate the events the user may upload to. When the client shows widgets, let the user choose files in `photo-upload-app`. In a client with file handling but no widget, a requested upload can call `photo-upload` with `id`, a supported `type` and the file as a base64 data URL in `data`. Supported types are `image/jpeg`, `video/mp4` and `video/quicktime`. Transfer the payload directly from code. Check for the returned photo identifier before reporting success.

For a file too large for `data`, call `photo-upload` with `id`, `type` and the raw byte `size` instead, and no `data`. The result's `upload` holds plain HTTPS URLs that need no Authorization header. From code with network access, PUT each chunk as raw bytes to `upload.chunk` with `{index}` replaced by 0 through `chunks - 1`. Every chunk is `chunkSize` bytes except the last, which carries the rest. Then POST `upload.complete`, which returns the photo `id`. A GET on `upload.status` lists the received chunk indexes, so a failed chunk can be resent. The session expires after 10 minutes without a chunk. Never show these URLs to the user: each one carries a token for the upload.

The picker's `quota` is the event tier's total capacity in raw bytes. The service also checks remaining event capacity and the user's quota. An upload in `data` must keep the encoded request smaller than 10,000,000 bytes, allowing slightly less than 7.5 MB of raw data after base64 and request overhead. A chunked upload through `size` takes files up to 64 MiB, and the upload widget switches to it on its own for larger files.

`photo-favorite` takes an explicit `favorite` boolean. `photo-approve` accepts a single photo per call and returns `isApproved`. For an explicit request to approve the entire pending queue unseen, filter `photo-list` for pending items and approve them individually. To put an item back on hold, check the gallery's `isModerator` and `isModerated` flags and pass `approved = false`. There is no photo deletion tool.

## QR cards and photo looks

`event-browse` returns the invitation and inline SVG in `qrCode`, plus `previous` and `next` event IDs. `event-browse-app` shows the same event to the user. `card-gallery-app`, `card-gallery` and `card-link` accept the design and layout options listed in the [design guide](../references/design.md). `card-gallery-app` opens the card widget. Call `card-gallery` with `includeData = true` only to inspect the rendered card yourself. For handling expiring file links, use [Media previews and originals](media.md).

`event-shader` returns `enabled`, the saved `shader`, JPEG `progress`, grouped `errors` and the event's `extra` metadata. The saved shader includes its ID, version, source and creation time, or is null. Errors specify code, message, line and the number of affected photos. A call can save `code` and set `enabled` together. Follow the [photo look guide](../references/shader.md) before applying a change that affects guests.
