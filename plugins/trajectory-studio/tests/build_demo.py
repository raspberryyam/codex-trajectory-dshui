"""Bundle the synthetic MCP host and the production viewer for offline use."""
import json
import re
from pathlib import Path

from ui_harness import app_resource_html, wrapper_html


def build_demo():
    source = json.dumps(app_resource_html()).replace("<", r"\u003c")
    page, count = re.subn(
        r"viewer\.src = .*?;",
        lambda _: f"viewer.srcdoc = {source};",
        wrapper_html("en"),
    )
    assert count == 1
    return page.replace("Codex Trajectory UI Harness", "Trajectory Studio · Demo")


if __name__ == "__main__":
    destination = Path(__file__).resolve().parents[3] / "Demo.html"
    destination.write_text(build_demo(), encoding="utf-8")
