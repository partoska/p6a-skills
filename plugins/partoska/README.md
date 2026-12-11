# Partoska Plugin

Manage [Partoska.com](https://www.partoska.com) photo-sharing events from Claude Code or Codex. Partoska collects photos and videos from guests at weddings, birthdays, parties, and other events through an invite link or QR code.

## What the Partoska server can do

The plugin acts through your signed-in Partoska account. The actions available depend on your role in the selected event.

- **Send photos and videos to an event.** When you upload, `photo-picker` sends the selected file to Partoska. In an unmoderated event, guests can see it immediately. In a moderated event, it stays pending until approved.
- **Publish or hide a guest upload.** A moderator can use `photo-approve` to publish an upload in the event gallery. In a public event, anyone with the invite link can see it, including visitors who are signed out. Putting it back on hold hides it from other guests and keeps the file available to its author and moderators.
- **Change who can see the gallery.** An organizer can use `event-update` to make an event public or private and turn upload moderation on or off. Making it public lets people with the invite link view the gallery without signing in. Moderation determines whether new uploads need approval before other guests see them.
- **Join an event and change guest access.** `event-join` uses an invitation to join or request access for the signed-in user. An organizer can use `event-trusted` to add or remove a trusted email address or domain. Adding an entry immediately approves matching pending requests and lets future matching guests join a private event by invitation. Removing the entry deletes that trust rule. Guests who already gained access keep it.
- **Change the photos guests see.** An organizer can use `event-shader` to save, enable, or disable a photo look. Changing an active look temporarily hides each JPEG from guests until Partoska finishes rendering it. Turning the look off shows the original photos.
- **Create events and save favorites.** `event-create` creates an event owned by the signed-in user and generates an invite link. `event-update` edits its name, description, or upload dates and can star an event for the current user. `photo-favorite` saves or removes a photo from that user's favorites.

You can also find events, browse galleries, review photos against your rules, and check a gallery before making it public. The plugin returns invite links, QR codes, printable cards, and photo download links. It can design posters, collages, and recaps or draft a reminder for the host to send through their own messaging app.

## Components

- **Skill `partoska`:** instructions that teach your agent how to use the Partoska tools and when to load each reference guide.
- **MCP server `partoska`:** a remote HTTP connection to `https://api.partoska.com/mcp/v1`.

## Data and Connections

The plugin connects only to the Partoska MCP server at `https://api.partoska.com/mcp/v1`. Event details, photos, and moderation actions are sent to and read from Partoska through that server. The plugin runs no local code, hooks, or scripts, and it sends no data to any other service.

## Installation

### Claude Code

In Claude Code, run:

```
/plugin install partoska --marketplace partoska/p6a-skills#claude-dist
```

Or from your shell:

```bash
claude plugin marketplace add partoska/p6a-skills#claude-dist
claude plugin install partoska@partoska
```

### Codex

```bash
codex plugin marketplace add partoska/p6a-skills --ref codex-dist
codex plugin add partoska@partoska
```

If you already use the Partoska connector on claude.ai or ChatGPT, the plugin adds a second connection to the same server, so the tools would show up twice.

## Usage

Once the plugin is installed, ask your agent about your events:

```
Show me the latest photos from my event B-Day
Create an event for Saturday and give me the QR code
Moderate the pending photos at my party
```

## Links

- **Website:** [https://www.partoska.com](https://www.partoska.com)
- **Support:** [https://www.partoska.com/contact](https://www.partoska.com/contact)
- **Privacy Policy:** [https://www.partoska.com/legal/privacy-policy](https://www.partoska.com/legal/privacy-policy)
- **Terms of Service:** [https://www.partoska.com/legal/terms-of-service](https://www.partoska.com/legal/terms-of-service)

## License

MIT License. Copyright (C) 2026 Fabrika Charvat s.r.o. Developed by [Partoska Laboratory](https://lab.partoska.com) team.
