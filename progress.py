"""Generate a local snapshot. No session logs or credentials are accessed."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent
snapshot = {"groups": []}
for line in (root / "PROGRESS.md").read_text().splitlines():
    if line.startswith("## "):
        snapshot["groups"].append({"name": line[3:], "checks": []})
    elif line.startswith("- ["):
        snapshot["groups"][-1]["checks"].append([line[3] == "x", line[6:]])
    elif " | " in line:
        key, value = line.split(" | ", 1)
        snapshot[key] = value
target = root / "progress-data.js"
temp = target.with_suffix(".tmp")
temp.write_text("renderProgress(" + json.dumps(snapshot, ensure_ascii=False) + ");\n")
temp.replace(target)
