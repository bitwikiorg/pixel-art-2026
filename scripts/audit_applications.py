"""Validate application links, evidence categories and the exported catalogue."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def data(name):
    return json.loads((root / "_data" / (name + ".json")).read_text())


experiments = data("experiments")
ids = {row["id"] for row in experiments}
entries = data("applications")
assert set(entries) == ids
for key, row in entries.items():
    assert row["related"] in ids - {key}, key
    for field in ("purpose", "application", "comparison", "failure", "follow"):
        assert row[field].strip(), (key, field)
site = root / "_site"
if (site / "index.html").exists():
    assert json.loads((site / "experiment/catalogue.json").read_text()) == {
        "version": 1, "experiments": experiments, "applications": entries,
        "references": data("experiment_references"), "groups": data("experiment_groups")
    }
    html = (site / "experiment/index.html").read_text()
    for goal in {row["purpose"] for row in entries.values()}:
        assert f"<option>{goal}</option>" in html, goal
    for row in experiments:
        page = (site / row["url"].strip("/") / "index.html").read_text()
        assert entries[row["id"]]["application"] in page, row["id"]
print(f"Validated {len(ids)} application records and related experiments.")
