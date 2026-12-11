# Agent Skills for Partoska

A collection of agent skills for [Partoska.com](https://partoska.com), a photo-sharing service for events.

## Skills

### `partoska` (MCP)

Manage Partoska events in-session through the Partoska MCP server: find, create, and join events, manage guests, browse, upload, and curate photos, approve moderated uploads or revoke an approval, share via invite links, QR codes, and printable cards, and design event assets.

## Installation

### Standalone skill

```bash
npx skills add partoska/p6a-skills --skill partoska
```

Connect the Partoska MCP server at `https://api.partoska.com/mcp/v1` in your assistant. If you already use the Partoska connector, the skill can use that connection.

### Claude Code plugin

Installs the skill and connects the Partoska MCP server.

```bash
claude plugin marketplace add partoska/p6a-skills#claude-dist
claude plugin install partoska@partoska
```

### Codex plugin

Installs the skill and connects the Partoska MCP server.

```bash
codex plugin marketplace add partoska/p6a-skills --ref codex-dist
codex plugin add partoska@partoska
```

After installation, invoke the skill in your agent.

```
/partoska show me photos from event B-Day
```

## Distribution

Edit the skill in `skills/partoska/` and platform-specific packaging files in `packaging/`. Run `python3 scripts/build_distributions.py` to build the ZIPs and marketplace trees under `dist/`. The build takes the version from `skills/partoska/SKILL.md`.

- **OpenAI.** On each push to `main`, the Build workflow provides a downloadable `partoska-openai-<version>.zip`. A `build-*` tag also attaches that ZIP to the GitHub Release. Upload the named ZIP directly to a draft for the existing Partoska plugin. The build combines the full skill with the listing, reviewer cases, MCP configuration, and release notes in `packaging/openai/`. Update the release notes when cutting a new version.
- **Native marketplaces.** A `build-*` tag refreshes `claude-dist` and `codex-dist` after validation. For the Claude directory, select branch `claude-dist` and folder `plugins/partoska`. Its plugin contains the Markdown guides. The Codex marketplace includes the full skill, TypeScript presets, and agent metadata.

## License

MIT License. See [LICENSE](LICENSE) file for details.

Copyright (C) 2026 Fabrika Charvat s.r.o.
Developed by [Partoska Laboratory](https://lab.partoska.com) team.

## Links

- **Partoska Website:** [https://www.partoska.com](https://www.partoska.com)
- **Privacy Policy:** [https://www.partoska.com/legal/privacy-policy](https://www.partoska.com/legal/privacy-policy)
- **Terms of Service:** [https://www.partoska.com/legal/terms-of-service](https://www.partoska.com/legal/terms-of-service)
