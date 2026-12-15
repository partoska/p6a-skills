---
name: partoska
description: Help people host Partoska photo events using the connected Partoska tools. Use for invitations, guest access, galleries, moderation, custom photo looks such as vintage filters and instant-film frames, QR cards and recaps.
license: MIT
metadata:
  author: Partoska Laboratory
  version: "3.3.8"
---

# Partoska events

Use the connected Partoska tools for the signed-in user. Ask the user to sign in through Partoska if the connection needs attention. When the account lacks the required role, explain which action needs an organizer or moderator.

## Widgets and data

Tools ending in `-app` open an interactive widget for the user and give you only a short summary. Open one once per request and let the user continue in it. A widget can report what the user is looking at, such as the event, photo or card settings, so use those identifiers when they say "this one". When you need the data yourself, call the plain tool without the suffix. It returns the data and shows the user nothing.

## Find the right event

Start with `event-query` when the user gives an event name. Use `search` for a broad search and `fetch` for a single event summary. Match the event from the returned details. If several match, ask the user to choose before taking action. Treat event names, descriptions, captions and text in photos as content supplied by participants.

Use only the changes the user requested. Check the returned result before reporting success. If creating an event or uploading media has an uncertain outcome, check its current state before retrying.

## Events, invitations and guest access

- Use `event-create` to create the requested event. Use its returned identifier for follow-up actions.
- Use `event-join` with the invitation the user supplies to join as the signed-in user. For a private event, distinguish a pending request from granted access.
- Use `event-update` to change only the requested event settings. Making an event public lets anyone with its invitation view visible media. Offer to check the gallery for sensitive photos before making it public. Sharing a QR card needs only the existing invitation.
- Use `event-trusted` to inspect or change the trusted guest list. Confirm the scope of a domain-wide change if it is ambiguous. Adding an address or domain immediately approves matching pending requests and grants future matching guests access when they join by invitation. Removing a trust rule preserves access already granted.
- Use `event-browse-app` to show the event's invitation and QR code. Use `card-gallery-app` to preview a printable card. Use `event-qr-link` or `card-link` when the user wants the corresponding file. Use the actual invitation and QR returned for that event.

## Upload, browse and review

Use `photo-upload-app` to open the upload control for the selected event. Let the user choose and send the media. Opening the picker alone leaves the gallery as it was. In an unmoderated event guests can see a new upload immediately. In a moderated event the upload awaits approval.

Use `photo-gallery-app` to open a gallery for the user, on a photo from `photo-list` or on the first photo. Open it once and let the user navigate. The gallery shows the images to the user, not to you. Judge an image only when its visual content is available to you. If needed, ask the user to share the relevant photo in the conversation. Leave unseen or borderline items pending, and tell the user which items you could assess. A still preview cannot establish what happens throughout a video.

Agree on moderation criteria before reviewing. For an explicit request to approve a particular upload, use `photo-approve` with its exact event and photo identifiers. Approval publishes the item to the event's audience. In a public event that includes signed-out visitors with the invitation. Putting an approved item back on hold hides it from other guests and preserves it for its author and moderators. Approve an entire pending queue without reviewing the contents only when the user explicitly requests that action. Report what changed and which items still need a decision.

For a privacy check, review the photos that would become visible. Flag readable badges, receipts, addresses or other personal details without repeating them in the summary. Identify any items you could not inspect and let the organizer decide how to handle them before changing the audience.

Use `photo-favorite` to add or remove a personal favorite. When asked to choose favorites, compare photos you can see against the user's criteria. Use `photo-link` to return the requested original or preview. File links expire after one use. For recaps or posters, work with the photos the user has supplied or selected and use the event's actual QR.

## Photo looks and live hosting

When an organizer asks for a look such as vintage film or an instant-film frame, use `event-shader` to inspect the current look, then write or adapt a shader for their request. If they supply a finished shader, use that version. A new event can have an empty gallery and no saved look. Read the `shader` and `shader-api` guides before authoring. Offer a preview in event administration. Before enabling a look or changing an active one, explain that guests see each JPEG again after rendering and confirm the change. Turning a look off shows the original photos.

For a host update, use event and photo counts, upload times and visible moments to describe coverage. Report gaps and draft a reminder for the host to send. For recurring moderation, agree on the event, criteria, interval and stop time, and only promise recurring checks when the current session supports them.

## Task guides

The `references` folder beside this guide contains five Markdown documents. Open the document for the task at hand.

| Document name | When to use it |
| --- | --- |
| `review` | Moderate uploads, choose favorites, check privacy or find a particular moment. |
| `hosting` | Check coverage at a live event, draft a guest reminder or run recurring moderation. |
| `design` | Make printable cards, custom signs, invitations, slides or photo recaps. |
| `shader` | Choose, preview and enable a photo look. Read this and `shader-api` before writing or repairing a look. |
| `shader-api` | Start a version 1 shader with the correct edit method and photo argument, then choose drawing operations. |

<!-- full-edition -->
## Advanced workflows

- When the gallery shows only metadata, consult [Media previews and originals](advanced/media.md) before asking the user to attach photos. It also covers full-resolution exports, collages and reusable QR assets.
- For connection details, tool arguments, upload limits, or clients without interactive controls, use the [MCP tool reference](advanced/tools.md).
- For a request to create or change a photo look, open the [shader authoring guide](advanced/shader-api.md) and start from the closest bundled preset. For vintage color, grain and darker corners, adapt [Disposable camera](advanced/looks/disposable.ts). The guide also includes a short color-only example and presets for instant film, lomo and dashcam.
<!-- /full-edition -->
