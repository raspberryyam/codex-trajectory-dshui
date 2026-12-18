# codex-trajectory-dshui

[Dashboard](Progress.html) · [Roadmap](ROADMAP.md) · [Checks](PROGRESS.md) · [Changes](CHANGELOG.md)

Open Progress.html locally to follow saved milestone updates. In Conversation, Jump to turn selects the first matching event for that turn. Slowest selects the longest timed tool in the loaded, filtered rows. Load earlier records to expand the search.

Trajectory Studio is a local Codex plugin with a DeepSeek-inspired conversation timeline and a resizable event inspector. It extends [icesixgod/codex-trajectory](https://github.com/icesixgod/codex-trajectory) 1.1.0. The original analytics and live view remain accessible.

![Sample conversation with a selected tool call](docs/conversation.png)

## Install

With Codex CLI and uv on your PATH, run these commands from the repository root.

```sh
codex plugin marketplace add "$PWD"
codex plugin add trajectory-studio@studio-local
```

Keep the checkout in place. Restart Codex and ask “Use Trajectory Studio to show this task.” Select an event to inspect it. With a row focused, use ↑ and ↓ to move, Home and End to jump, and Escape to close the inspector. Click Failures to narrow the current search to errors.

Safe summary is the initial default. Full details may contain sensitive data. Review the confirmation before enabling them. Step boundaries are approximate. The viewer only shows available recorded summaries, bounded tool details and metadata. A missing tool schema cannot be reconstructed from a single call.

## Offline demo and browser test

Run from the repository root. The demo uses synthetic sessions and embeds the production viewer. It does not read local session history.

```sh
plugin=plugins/trajectory-studio
PYTHONPATH="$plugin/scripts" python3 "$plugin/tests/build_demo.py"
node smoke.mjs
```

Open Demo.html directly in a browser. The browser test uses Node 22 and Chrome on macOS. Set CHROME to a Chromium executable on other platforms. The test prints the temporary screenshot path.

## Source

The conversation UI is in [studio.js](plugins/trajectory-studio/assets/studio.js) and [studio.css](plugins/trajectory-studio/assets/studio.css). The Python MCP resource builder embeds both in trajectory.html. The upstream [documentation](plugins/trajectory-studio/README.md) and tests describe the original plugin and may reference its old identity and default analytics layout.

See the upstream [MIT license](plugins/trajectory-studio/LICENSE) and [DeepSeek Harness notice](plugins/trajectory-studio/LICENSES/DeepSeek-Harness.txt).

## Narrow panels

At 680 px and below, the timeline sits above the inspector. Drag the divider or focus it and use the arrow keys to resize. Double-click to reset. [View the 390 px example](docs/panel.png).

## Message inspector

Select a message to see its [formatted preview](docs/message.png). Preview supports bullets, inline code and fenced code. Raw shows unformatted text from the current privacy mode. Source identifies the record, timestamps and available metadata. Recorded text may be truncated. Tool events retain their own tabs.
