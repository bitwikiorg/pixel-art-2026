"""Check published summaries independently of training. Requires Python and Node."""
import json
import math
from collections import Counter
from itertools import product
from pathlib import Path
from statistics import mean
from subprocess import check_output

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / "_data/observations.json").read_text())
archive = json.loads((ROOT / "experiments/results/equal-state-audit.json").read_text())
article = (ROOT / "research/14-evidence.md").read_text()
fits = data["fits"]
fields = json.loads(check_output(["node", "experiments/field_checks.js"], cwd=ROOT))
for key in ("meanGain", "meanTransfer"):
    assert math.isclose(fields["selection"].pop(key), data["fields"]["selection"].pop(key), abs_tol=1e-9)
assert fields == data["fields"]

# Classify all coordinate pairs, independent of the model's pair generator.
def predict(point):
    x, y = point
    return max(((-1, 0), (1, 0), (0, -1), (0, 1)), key=lambda v: sum(
        0 <= x+t*v[0] < 12 and 0 <= y+t*v[1] < 12 for t in range(1, 12)
    ))


points = list(product(range(12), repeat=2))
proposal = {a: predict(a) for a in points}
geometry = {}
for d in range(2, 9):
    by_anchor = Counter()
    hits = both = reverse = 0
    for a, b in product(points, repeat=2):
        dx, dy = b[0]-a[0], b[1]-a[1]
        if dx*dy or abs(dx)+abs(dy) != d:
            continue
        by_anchor[a] += 1
        right = proposal[a] == (dx//d, dy//d)
        swapped = proposal[b] == tuple(-x for x in proposal[a])
        hits += right
        reverse += swapped
        both += right and swapped
    assert hits == len(by_anchor) == 144 - max(0, 2*d-12)**2
    geometry[d] = dict(n=sum(by_anchor.values()), correct=hits, reverse=reverse,
                       both=both, quartets=list(by_anchor.values()).count(4))

labels = {"vector": "Vector", "tensor": "Tensor", "transformer": "Inner tokens"}
assert Counter((f["mode"], f["seed"]) for f in fits) == Counter(product(labels, archive["seeds"]))
disagreements = set()
for fit in fits:
    mode, seed, rows = fit["mode"], fit["seed"], fit["checks"]
    assert [r["distance"] for r in rows] == list(range(2, 9))
    assert sum(r["n"] for r in rows) == 2352
    reference = next(r for r in archive["architectures"][mode]["runs"] if r["seed"] == seed)
    precision = 4 if mode == "transformer" else 3
    match = all(round(fit[k], precision) == reference[k+"_accuracy"] for k in ("near", "far"))
    if not match:
        disagreements.add((mode, seed))
    assert fit["matches_archive"] == match
    for r in rows:
        g = geometry[r["distance"]]
        assert (r["n"], r["quartets"], r["anchor"]) == (g["n"], g["quartets"], g["correct"])
        assert r["anchor_both"] == g["both"] and r["anchor_reverse"] == g["reverse"]
        assert 0 <= r["both"] <= min(r["correct"], r["reverse"]) <= r["n"]
        assert 0 <= r["reverse"]-r["both"] <= r["n"]-r["correct"]
        assert r["both"] % 2 == r["reverse"] % 2 == 0
        assert 0 <= r["seen_correct"] <= r["seen"] <= r["n"]
        assert 0 <= r["correct"]-r["seen_correct"] <= r["n"]-r["seen"]
        assert 0 <= r["perfect"] <= r["quartets"]
        if r["distance"] >= 5:
            assert r["seen"] == r["perfect"] == 0
assert disagreements == {("vector", 7), ("tensor", 7)}


def verify_row(label, values):
    row = "| " + label + "".join(f" | {v:.2%}" for v in values) + " |"
    assert row in article, row


for mode, name in [("anchor", "A only"), *labels.items()]:
    group = [r for f in fits if f["mode"] == mode for r in f["checks"]]
    far = [r for r in group if r["distance"] >= 5] or [geometry[d] for d in range(5, 9)]
    verify_row(name, [mean(r[k]/r["n"] for r in far) for k in ("correct", "both", "reverse")])
    if group:
        near = [r for r in group if r["distance"] < 5]
        seen, good, total, hits = (sum(r[k] for r in near) for k in ("seen", "seen_correct", "n", "correct"))
        verify_row(name, [good/seen, (hits-good)/(total-seen)])

replay = json.loads((ROOT / "experiments/results/seed-7-replay.json").read_text())
assert replay["seed"] == 7 and len(replay["training"]) == len(replay["isolated_first_steps"]) == 4
for run in replay["training"]:
    a, b = run["fingerprints"]
    assert a["initial"] == b["initial"] and run["updates"] == 144
    if run["first_difference"] is None:
        assert a == b and run["scores"][0] == run["scores"][1]
    else:
        assert run["first_difference"] == 1 and a["step_one"] != b["step_one"]
    prefix = f"{labels[run['mode']]} | {run['threads']} | {run['first_difference']}"
    verify_row(prefix, [s["far"] for s in run["scores"]])
for run in replay["isolated_first_steps"]:
    assert run["repetitions"] == 8 and set(run["distinct"].values()) == {1}
print("Field checks, 9 fits, exhaustive geometry, replay and published score tables passed.")
