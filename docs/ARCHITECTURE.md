# How a session becomes a timeline

The local marketplace resolves to plugins/trajectory-studio. Its MCP launcher starts the Python server with uv. The projection module builds bounded session records and embeds the app bridge, CSS and JavaScript in the MCP UI resource.

The host supplies a summary. The viewer loads details on demand after opt-in. The original analytics and live views share the session model. Live monitoring uses summary snapshots and revision checks. The conversation view filters the loaded events and keeps their chronological order. Turn and duration shortcuts select existing rows. Tab changes update only the inspector.

The dashboard is independent of the plugin. progress.py generates progress-data.js from PROGRESS.md. Progress.html checks that file every five seconds without a server or access to session data.
