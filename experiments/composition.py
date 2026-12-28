"""Experiment 0. Run python experiments/composition.py SEED MODE --steps 8 on CPU."""
import argparse
import itertools
import json
import random
import torch
from torch import nn
import torch.nn.functional as F

SIDE, WIDTH, STEPS, EPOCHS = 16, 48, 4, 24
SEEDS = (7, 17, 29, 41, 53)
MODES = ("persistent", "per_step", "fixed")
MOVES = torch.tensor([[-1, 0], [1, 0], [0, -1], [0, 1]])
N = SIDE**2


def split(seed):
    rng = random.Random(seed)
    train, test, long = [], [], []
    for length in range(2, 9):
        rows = list(itertools.product(range(4), repeat=length))
        rng.shuffle(rows)
        if length <= 4:
            k = len(rows)//4
            test.extend(rows[:k])
            train.extend(rows[k:])
        else:
            long.extend(rows[:128])
    assert len(set(train + test + long)) == 252 + 84 + 512
    return train, test, long


def label(rows):
    displacement = torch.stack([MOVES[list(r)].sum(0) for r in rows])
    return (displacement.sign()+1) @ torch.tensor([3, 1])


def encode(rows):
    x = torch.zeros(len(rows), N, 4)
    for j, r in enumerate(rows):
        x[j, 116:116+len(r)] = F.one_hot(torch.tensor(r), 4).float()
    return x


def permute(x, p):
    return x.gather(1, p.unsqueeze(-1).expand_as(x))


class Field(nn.Module):
    def __init__(self):
        super().__init__()
        self.write = nn.Linear(4, WIDTH, bias=False)
        self.send = nn.Linear(WIDTH, 4, bias=False)
        self.update = nn.Linear(8, WIDTH, bias=False)
        self.read = nn.Sequential(nn.Linear(WIDTH, 32), nn.ReLU(), nn.Linear(32, 9))

    def advance(self, x):
        m = self.send(x).view(-1, SIDE, SIDE, 4).permute(0, 3, 1, 2)
        near = F.avg_pool2d(m, 3, stride=1, padding=1)
        msg = torch.cat([m, near], 1).permute(0, 2, 3, 1).reshape(-1, N, 8)
        return torch.tanh(x + self.update(msg))

    def decode(self, x):
        return self.read(x.amax(1))

    def trace(self, inputs, schedule):
        x = self.write(inputs)
        states = [permute(x, schedule[0])]
        for p in schedule[1:]:
            states.append(permute(self.advance(states[-1]), p))
        return states


def schedule(mode, fixed, batch, rng):
    identity = torch.arange(N).expand(batch, N)
    first = fixed.expand(batch, N) if mode == "fixed" else identity
    return [first] + [torch.stack([torch.randperm(N, generator=rng) for _ in range(batch)])
                      if mode == "per_step" else identity for _ in range(STEPS)]


def region(states, orders, original):
    # Follow a cell's address through all permutations up to each update.
    idx = torch.full((len(states[0]),), original)
    result = []
    for x, p in zip(states, orders):
        idx = (p == idx[:, None]).long().argmax(1)
        result.append((idx, x[torch.arange(len(x)), idx]))
    return result


@torch.no_grad()
def evaluate(model, mode, fixed, seed, train, test, long):
    rng = torch.Generator().manual_seed(20000+seed)
    def observe(rows):
        orders = schedule(mode, fixed, len(rows), rng)
        states = model.trace(encode(rows), orders)
        return orders, states, [model.decode(x).argmax(1) for x in states]
    def scores(rows, pred):
        target = label(rows)
        return [int((p == target).sum()) for p in pred]
    orders, states, _ = observe(train)
    features = region(states, orders, 117)
    y = F.one_hot(label([r[:2] for r in train]), 9).double()
    fits = []
    for _, x in features:
        z = torch.cat([x.double(), torch.ones(len(x), 1)], 1)
        fits.append(torch.linalg.solve(z.T@z + 0.01*torch.eye(WIDTH+1), z.T@y))
    _, _, pred = observe(test)
    result = {"id": scores(test, pred)}
    orders, states, pred = observe(long)
    result["ood"] = scores(long, pred)
    result["length"] = [scores(long[i:i+128], [pred[-1][i:i+128]])[0] for i in range(0,512,128)]
    prefix = label([r[:2] for r in long])
    result["probe"] = [int(((torch.cat([x.double(), torch.ones(len(x),1)], 1) @ w).argmax(1) == prefix).sum())
                       for (_, x), w in zip(region(states, orders, 117), fits)]
    result["prefix_majority"] = int((prefix == y.sum(0).argmax()).sum())
    # Flip both prefix moves, preserve suffix and shuffle schedule.
    donor = [(r[0]^1, r[1]^1, *r[2:]) for r in long]
    other = model.trace(encode(donor), orders)
    goal = label(donor)
    changed = goal != label(long)
    def counts(out):
        return [int(((out == goal) & changed).sum()), int(((out != pred[-1]) & ~changed).sum())]
    result["changed"] = int(changed.sum())
    result["original"] = counts(pred[-1])
    result["donor"] = counts(model.decode(other[-1]).argmax(1))
    for key, cell in [("patch", 117), ("control", 120)]:
        idx, _ = region(states[:2], orders[:2], cell)[1]
        rows = torch.arange(len(idx))
        x = states[1].clone()
        x[rows, idx] = other[1][rows, idx]
        for p in orders[2:]:
            x = permute(model.advance(x), p)
        result[key] = counts(model.decode(x).argmax(1))
    return result


def run(seed, mode):
    torch.set_num_threads(1)
    torch.manual_seed(seed)
    model = Field()
    opt = torch.optim.AdamW(model.parameters(), lr=.007)
    train, test, long = split(seed)
    x, y = encode(train), label(train)
    batches = torch.Generator().manual_seed(seed+1000)
    rng = torch.Generator().manual_seed(seed+10000)
    fixed = torch.randperm(N, generator=torch.Generator().manual_seed(seed+30000))
    for _ in range(EPOCHS):
        for ids in torch.randperm(len(x), generator=batches).split(42):
            states = model.trace(x[ids], schedule(mode, fixed, len(ids), rng))
            loss = F.cross_entropy(model.decode(states[-1]), y[ids])
            assert torch.isfinite(loss)
            opt.zero_grad()
            loss.backward()
            opt.step()
    model.eval()
    stats = evaluate(model, mode, fixed, seed, train, test, long)
    return dict(seed=seed, mode=mode, torch=str(torch.__version__),
                parameters=sum(p.numel() for p in model.parameters()),
                fixed=fixed.tolist() if mode == "fixed" else None, **stats)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("seed", type=int, choices=SEEDS)
    parser.add_argument("mode", choices=MODES)
    parser.add_argument("--steps", type=int, choices=[4, 8], default=4)
    a = parser.parse_args()
    STEPS = a.steps
    print(json.dumps(run(a.seed, a.mode)))
