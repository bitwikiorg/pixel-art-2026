"""Exhaustive ordered-pair checks on fresh equal-state fits. Python 3.11+, PyTorch 2.8 CPU.
Run from the repository root with OMP_NUM_THREADS=4 MKL_NUM_THREADS=4.
python experiments/pair_audit.py vector 7
"""

import argparse
import json
import sys
from pathlib import Path
from collections import defaultdict
import torch
from pixel_primitives import run_experiment

N = 12
MOVES = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def population(d):
    for y in range(N):
        for x in range(N):
            for label, (dx, dy) in enumerate(MOVES):
                u, v = x + d * dx, y + d * dy
                if 0 <= u < N and 0 <= v < N:
                    yield (y * N + x, v * N + u), label


def baseline(a):
    y, x = divmod(a, N)
    room = (x, N - 1 - x, y, N - 1 - y)
    return room.index(max(room))


def counts(rows, preds, seen):
    by_a = defaultdict(list)
    tally = dict(
        n=len(rows), correct=0, seen=0, seen_correct=0, reverse=0, both=0, anchor=0,
        anchor_both=0, anchor_reverse=0
    )
    for (a, b), label in rows:
        right = preds[a, b] == label
        repeat = (a, b) in seen
        by_a[a].append(right)
        tally["correct"] += right
        tally["seen"] += repeat
        tally["seen_correct"] += repeat and right
        tally["reverse"] += preds[b, a] == (preds[a, b] ^ 1)
        tally["both"] += right and preds[b, a] == (label ^ 1)
        tally["anchor"] += baseline(a) == label
        tally["anchor_both"] += baseline(a) == label and baseline(b) == (label ^ 1)
        tally["anchor_reverse"] += baseline(b) == (baseline(a) ^ 1)
    sets = [values for values in by_a.values() if len(values) == 4]
    return dict(**tally, quartets=len(sets), perfect=sum(map(all, sets)))


@torch.inference_mode()
def evaluate(model, training):
    seen = set()
    for i in range(len(training)):
        x, _ = training[i]
        seen.add(tuple(int(c.argmax()) for c in x))
    model.eval()
    for d in range(2, 9):
        rows = list(population(d))
        assert len(rows) == len(dict(rows)) == 4 * N * (N - d)
        xs = torch.zeros((len(rows), 2, N * N))
        for i, ((a, b), _) in enumerate(rows):
            xs[i, 0, a] = xs[i, 1, b] = 1
        output = torch.cat([model(batch) for batch in xs.view(-1, 2, N, N).split(128)])
        assert torch.isfinite(output).all()
        guesses = output.argmax(1).tolist()
        metrics = counts(rows, dict(zip(dict(rows), guesses)), seen)
        assert metrics["quartets"] == max(0, N - 2 * d) ** 2
        yield dict(distance=d, **metrics)


def matches_archive(mode, seed, near, far):
    data = json.loads((Path(__file__).parent / "results/equal-state-audit.json").read_text())
    old = next(row for row in data["architectures"][mode]["runs"] if row["seed"] == seed)
    tolerance = 0.00005 if mode == "transformer" else 0.0005
    return (abs(near - old["near_accuracy"]) <= tolerance and
            abs(far - old["far_accuracy"]) <= tolerance)


def run(mode, seed):
    checks = []
    result = run_experiment(
        mode,
        epochs=12,
        train_count=1536,
        test_count=384,
        seed=seed,
        inspect_model=lambda model, ds: checks.extend(evaluate(model, ds)),
    )
    return dict(
        mode=mode,
        seed=seed,
        torch=str(torch.__version__),
        threads=torch.get_num_threads(),
        near=result.near_accuracy,
        far=result.far_accuracy,
        matches_archive=matches_archive(mode, seed, result.near_accuracy, result.far_accuracy),
        checks=checks,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["vector", "tensor", "transformer"])
    parser.add_argument("seed", type=int, choices=[7, 17, 29])
    args = parser.parse_args()
    json.dump(run(args.mode, args.seed), sys.stdout, indent=2)
    print()
