import json, sys
from tools.tool_registry import registry
registry.discover()
P = "projects/waggle-dance"
import os; A = os.path.abspath(P)
ed = {
  "render_runtime": "remotion",
  "composition_mode": "atelier",
  "bespoke": {
    "entry": f"{P}/index.tsx",
    "composition_id": "WaggleDance",
    "props_path": f"{A}/artifacts/props.json",
    "public_dir": f"{A}/public",
    "art_direction": f"{P}/art-direction.md",
    "crf": 12,
    "concurrency": 4,
  },
}
json.dump(ed, open(f"{P}/artifacts/edit_decisions.json", "w"), indent=1)
r = registry._tools["video_compose"].execute({
  "operation": "render",
  "edit_decisions": ed,
  "output_path": f"{A}/renders/final.mp4",
  "remotion_browser_executable": "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "remotion_concurrency": 4,
})
print("success", r.success, r.error)
json.dump(r.data, open("projects/waggle-dance/renders/render_result.json","w"), indent=1, default=str)
