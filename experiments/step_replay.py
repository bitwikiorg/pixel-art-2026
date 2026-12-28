"""Locate the first difference in repeated seed-7 CPU updates. Requires PyTorch and NumPy."""
import hashlib
import json

import torch
from torch.utils.data import DataLoader
from pixel_primitives import RelationDataset, make_model


def fingerprint(*values):
    digest = hashlib.sha256()
    for value in values:
        digest.update(value.detach().cpu().contiguous().numpy().tobytes())
    return digest.hexdigest()


def first_step(mode):
    # Match the first shuffled batch and update in pixel_primitives.run_experiment.
    torch.manual_seed(7)
    torch.set_num_threads(max(1, min(4, torch.get_num_threads())))
    generator = torch.Generator().manual_seed(84)
    loader = DataLoader(RelationDataset(1536, 12, 2, 4, 7), batch_size=128,
                        shuffle=True, generator=generator)
    model, _ = make_model(mode, 16, 6)
    opt = torch.optim.AdamW(model.parameters(), lr=0.003, weight_decay=0.0001)
    x, y = next(iter(loader))
    opt.zero_grad(set_to_none=True)
    trace = dict(initial=fingerprint(*model.parameters()), batch=fingerprint(x, y))
    logits = model(x)
    loss = torch.nn.functional.cross_entropy(logits, y)
    trace["forward"] = fingerprint(logits, loss)
    loss.backward()
    trace["gradients"] = fingerprint(*(p.grad for p in model.parameters()))
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    trace["clipped"] = fingerprint(*(p.grad for p in model.parameters()))
    opt.step()
    trace["updated"] = fingerprint(*model.parameters())
    return trace


def train_twice(mode):
    """Record parameter equality after every AdamW update in the original loop."""
    from unittest.mock import patch
    from pixel_primitives import run_experiment

    original = torch.optim.AdamW.step
    traces, scores = [], []

    def step(opt, *args, **kwargs):
        params = [p for group in opt.param_groups for p in group["params"]]
        if not history:
            history.append(fingerprint(*params))
        result = original(opt, *args, **kwargs)
        history.append(fingerprint(*params))
        return result

    with patch.object(torch.optim.AdamW, "step", step):
        for _ in range(2):
            history = []
            result = run_experiment(mode, seed=7, epochs=12, train_count=1536, test_count=384)
            traces.append(history)
            scores.append(dict(near=result.near_accuracy, far=result.far_accuracy))
    assert len(traces[0]) == len(traces[1]) == 145
    first = next((i for i, (a, b) in enumerate(zip(*traces)) if a != b), None)
    return dict(mode=mode, torch=str(torch.__version__), threads=torch.get_num_threads(),
                updates=144, first_difference=first, scores=scores,
                fingerprints=[dict(initial=h[0], step_one=h[1], final=h[-1]) for h in traces])


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--full", action="store_true", help="Train twice instead of isolating the first step")
    args = parser.parse_args()
    for mode in ("vector", "tensor"):
        if args.full:
            print(json.dumps(train_twice(mode)), flush=True)
        else:
            runs = [first_step(mode) for _ in range(8)]
            distinct = {k: len({r[k] for r in runs}) for k in runs[0]}
            print(json.dumps(dict(mode=mode, torch=str(torch.__version__),
                                  threads=torch.get_num_threads(), repetitions=len(runs),
                                  distinct=distinct)))
