# Partoska

Use Claude to collect and share photos from a wedding, party or team event. Ask to see your event gallery, create a printable QR invitation, or review pending photos against rules you choose. Partoska uses your signed-in account and checks your role in the selected event.

## What the Partoska server can do

- **Create or join an event.** `event-create` creates an event owned by you and returns an invitation. `event-join` uses an invitation to join as you or request access to a private event.
- **Change event visibility and moderation.** An organizer can use `event-update` to make the gallery public or private, turn upload moderation on or off, or change event details and upload dates. In a public event, people with the invitation can view visible media while signed out.
- **Grant guest access.** An organizer can use `event-trusted` to add or remove a trusted email address or domain. An addition immediately approves matching pending requests and grants future matching guests access when they join by invitation. Removing an entry deletes that trust rule. Guests who already have access keep it.
- **Send photos and videos to the gallery.** `photo-upload-app` opens an upload window where you pick files. Opening it uploads nothing, and your files are sent only when you confirm there. `photo-upload` sends a file Claude already has, such as one you attached. Guests may see new uploads immediately in an unmoderated event. In a moderated event, uploads await approval.
- **Publish or hide a guest upload.** A moderator can use `photo-approve`, or the moderation controls in the `photo-gallery-app` gallery, to publish an upload to the event audience. In a public gallery, this includes signed-out visitors with the invitation. Putting an item back on hold hides it from other guests and keeps the file available to its author and moderators.
- **Change the photos guests see.** An organizer can use `event-shader` to save a photo look or turn a saved look on or off. Changing an active look temporarily hides each photo until it finishes rendering. Turning it off shows the original photos.
- **Save favorites.** `photo-favorite` and the `photo-gallery-app` gallery change your personal photo favorites. `event-update` and `event-browse-app` can star an event for you.

Everything else only reads or shows: `event-query`, `search`, `fetch`, `event-browse`, the QR view of `event-browse-app`, `event-qr-link`, `photo-list`, `photo-gallery`, `photo-link`, `card-gallery`, `card-gallery-app` and `card-link`. Card texts you edit in `card-gallery-app` apply to that card only and are not saved to the event.

No Partoska tool deletes photos, events or accounts, takes payments or sends messages to other people.

You can browse photos, get an invitation or a QR card, check the gallery before making it public, and ask for a reminder you can send to guests. For a visual review, Claude needs to be able to see the photos you want reviewed.

## Try it

- Show me the photos from my birthday party.
- Create an event for Saturday and give me its QR card.
- Check the pending wedding photos for visible name badges before approving them.
