"""Diagnose input overlap and a single-marker shortcut in the recorded equal-state task."""

from pathlib import Path
import json

from pixel_primitives import RelationDataset


def inputs(n, grid, low, high, seed):
    ds = RelationDataset(n, grid, low, high, seed)
    for i in range(len(ds)):
        tensor, label = ds[i]
        a, b = (int(channel.argmax()) for channel in tensor)
        yield (a, b), int(label)


def diagnose(cfg):
    grid = cfg["grid"]
    count = cfg["test_examples"]
    for seed in cfg["seeds"]:
        train = {pair for pair, _ in inputs(cfg["train_examples"], grid, 2, 4, seed)}
        overlap = sum(
            pair in train for pair, _ in inputs(count, grid, 2, 4, seed + 1_000_000)
        )
        correct = 0
        for (a, _), label in inputs(count, grid, 5, 8, seed + 2_000_000):
            y, x = divmod(a, grid)
            room = (x, grid - 1 - x, y, grid - 1 - y)
            correct += room.index(max(room)) == label
        yield seed, overlap, correct


if __name__ == "__main__":
    cfg = json.loads(
        (Path(__file__).parent / "results/equal-state-audit.json").read_text()
    )
    results = list(diagnose(cfg))
    print("seed,near_rows_in_training,far_correct_from_A_only")
    for row in results:
        print(*row, sep=",")
    print(
        "Far accuracy",
        sum(row[2] for row in results) / (len(results) * cfg["test_examples"]),
    )
