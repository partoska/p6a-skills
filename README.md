# Agent Skills for Partoska

A collection of agent skills for [Partoska.com](https://partoska.com), a photo-sharing service for events.

[![Partoska skill version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fpartoska%2Fp6a-skills%2Fcodex-dist%2Fplugins%2Fpartoska%2F.codex-plugin%2Fplugin.json&query=%24.version&label=partoska&color=blue)](https://github.com/partoska/p6a-skills/releases/latest)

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

## Maintaining the skill

Edit [the skill](skills/partoska/SKILL.md) and its [task guides](skills/partoska/references/) once for all editions. The standalone installer reads this directory directly. The release build also includes the [advanced guides and presets](skills/partoska/advanced/) in OpenAI and Codex. For the Claude directory it copies the shared task guides and omits the entrypoint's **Advanced workflows** section.

Edit [the listing descriptions](packaging/listing.json) for wording shared by the plugin manifests. Each platform's submission fields live under `packaging/`. To build the ZIPs and marketplace directories locally, run `python3 scripts/build_distributions.py` after staging new or moved skill files.

## License

MIT License. See [LICENSE](LICENSE) file for details.

Copyright (C) 2026 Fabrika Charvat s.r.o.
Developed by [Partoska Laboratory](https://lab.partoska.com) team.

## Links

- **Partoska Website:** [https://www.partoska.com](https://www.partoska.com)
- **Privacy Policy:** [https://www.partoska.com/legal/privacy-policy](https://www.partoska.com/legal/privacy-policy)
- **Terms of Service:** [https://www.partoska.com/legal/terms-of-service](https://www.partoska.com/legal/terms-of-service)
