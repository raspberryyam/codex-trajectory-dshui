# Trajectory Studio roadmap

The goal is to inspect a Codex conversation from the first recorded event through the last tool result, with the compact layout of the DeepSeek reference. Work stays local. Missing system context, private reasoning, schemas and exact step boundaries must never be invented.

## Release plan

Effort is a rough engineering estimate for remaining work at the start of this cycle. Each row passes only when both checks in [the tracker](PROGRESS.md) have evidence.

| Milestone | Depends on | Acceptance and scope | Effort |
|---|---|---|---|
| M1 Foundation | — | Independently installable marketplace plugin, local session summaries | Existing |
| M2 Conversation layout | M1 | Dense 30 px rows, readable inspector, accessible resizing at four widths | Existing |
| M3 Event inspection | M2 | Tool tabs, message preview, safe raw text, explicit opt-in | Existing |
| M4 Session navigation | M3 | Switch sessions without stale selections. Jump directly to a turn within the loaded page | 20–40 min |
| M5 Live monitoring | M4 | Verify existing live view entry and propagation of a synthetic event | 15–35 min |
| M6 Analysis | M4 | Locate failures and long-running tools. Preserve analytics and ordinary chronological browsing | 15–30 min |
| M7 Performance | M3 | Preserve row DOM across tab changes. Exercise a large synthetic page | 20–40 min |
| M8 Release | M5–M7 | Rebuild offline demo, run browser and MCP checks, install and verify inside the native Codex panel | 20–45 min plus host access |

## Completion and maintenance

A release is ready when all checks pass, the local installation matches the checkout and the Git tree is clean. Chrome fixtures alone cannot certify native rendering. Record any unverified host behavior separately. Keep changes in local Git unless publication is requested.

Update PROGRESS.md at each transition and run python3 progress.py. The dashboard reads only that generated snapshot. Each check has equal weight. Counts measure verified checks, not time remaining. Keep task data and personal paths out of the tracker.

Future work depends on available Codex data and host capabilities. Revisit richer context records, exact tool schemas and native integration after each upstream format change.
