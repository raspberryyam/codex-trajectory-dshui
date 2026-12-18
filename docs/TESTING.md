# Verification

Follow the offline demo instructions in the root README. The synthetic Chrome suite exercises the privacy boundary, inert HTML, tool and message tabs, keyboard navigation, failure filtering, resizing, session changes, turn selection, slowest tool, live refresh and row identity across a tab change with 500 events.

For the installed plugin, verify the reported server version with MCP initialize and read ui://trajectory-studio/trajectory-v2.html. Check that the embedded resource contains jumpTurn, slowestTool and renderStudioInspector. These checks passed for 1.5.0.

Native acceptance remains separate. In a Codex host with Trajectory Studio loaded, open a known task in summary mode. Verify the correct title and turn, select a tool, confirm hidden inputs, resize the panel, switch sessions and return. Record the result without saving personal session content. The original Codex Trajectory panel does not count.
