# Designing for a Partoska event

Start with the event name, date, place and any description returned by `event-query`. Use the host's language. Establish where guests will see the piece. A card held in the hand, a lobby screen and a printed keepsake each need a different layout.

## Printable photo-sharing cards

An organizer can preview a ready-made upload card with `card-gallery`. Choose a starting `design`, open the gallery once and let the organizer browse. Use these design names to match the event.

| Occasion | Designs |
| --- | --- |
| Birthdays and milestones | `bday` for birthdays and anniversaries, `wish` for balloons and confetti |
| Work and sport | `tech` for conferences and team events, `match` for tournaments |
| Outdoors | `forest` for nature trips, `garden` for floral parties, `cottage` for cabin weekends |
| Weddings and formal events | `romantic` for weddings, `gold` for warm elegance, `silver` for a cooler palette, `velvet` for balls and galas |
| Theme parties | `neon` for nightlife, `nineties` for retro parties, `hallows` for Halloween |

Use `card-link` for the selected design in `pdf` or `jpg` format. Both card tools accept `single` or `business` for layout, `a4` or `letter` for paper, a background choice and a locale. Supported locales are `en`, `cs`, `sk`, `pl`, `ru`, `es`, `de`, `fr`, `it`, `nl` and `uk`. The card file link is single-use. For a reusable guest invitation, use the invitation or QR from `event-browse`.

## Custom signs, tickets and slides

| Piece | What to put first |
| --- | --- |
| Table stand | On an A5 or A6 card, give the QR the most space. Add one invitation in the host's voice, such as “We'd love to see the day through your eyes.” |
| Poster or welcome page | Lead with the event name, then the date and place. Give the QR a clear label so guests know scanning it opens the photo event. |
| Ticket or invitation | Give practical details priority. A photo-sharing QR can be secondary. Keep it distinct from any admission code. Use only confirmed times, venue and entry instructions. |
| Projector slide or lobby screen | Start with a wide layout for a projector and a portrait layout for vertical signage. Use one message, a high-contrast QR and at most one main photo. Check the QR at the intended viewing distance. |

Use the QR artwork Partoska returns for the selected event. Preserve its proportions and clear margin. Keep the event's invitation permissions intact. For a new event without photos, build the design around its name, type and colors. Include a contest or prize only if the host supplies it.

## Collages and recap stories

For a collage, pick three to nine photos with different subjects and compositions. Let the host confirm the selection. Give the strongest image room and keep the event name secondary. Choose the shape and quality for the actual destination, such as a printed thank-you, a square carousel or a wide slide.

For a chronological recap, use `photo-list` in `taken-asc` order. Gaps of 20 to 30 minutes can suggest chapters. Check the photos before calling a chapter “speeches” or “dancing.” Select one or two distinct frames per moment, usually eight to fifteen overall. Use [photo review](review.md) to choose among visible images, or work from the host's selection. Caption only what the photos show or the host confirms. Open with the event name and date, and close with a thank-you and the invitation if guests can still add photos.
