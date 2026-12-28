"""CPU checks for Experiment 0. Run from the repository root with PyTorch."""
import itertools
import torch
import composition as c


@torch.no_grad()
def check():
    torch.set_num_threads(1)
    torch.manual_seed(7)
    field = c.Field()
    assert sum(p.numel() for p in field.parameters()) == 2633
    fixed = torch.randperm(c.N)
    samples = [(0, 2, 1), (1, 0), (0, 3), (0, 0, 0)]
    assert c.label(samples).tolist() == [3, 4, 2, 1]
    # A direction histogram suffices for every legal chain. No entity identities needed.
    for length in range(2, 9):
        rows = list(itertools.product(range(4), repeat=length))
        histogram = torch.tensor([[r.count(j) for j in range(4)] for r in rows])
        x = (histogram[:, 1] - histogram[:, 0]).sign()
        y = (histogram[:, 3] - histogram[:, 2]).sign()
        assert torch.equal(4 + 3*x + y, c.label(rows))
    for seed in c.SEEDS:
        train, test, long = c.split(seed)
        assert set(map(len, train)) == set(map(len, test)) == {2, 3, 4}
        for length in range(5, 9):
            assert sum(len(r) == length for r in long) == 128
    for depth in (4, 8):
        c.STEPS = depth
        for mode in c.MODES:
            p = c.schedule(mode, fixed, 4, torch.Generator().manual_seed(701))
            assert all(torch.equal(order.sort(1).values, torch.arange(c.N).expand(4, -1)) for order in p)
            assert torch.equal(p[0][0], fixed if mode == "fixed" else torch.arange(c.N))
            assert all(torch.equal(order[0], torch.arange(c.N)) == (mode != "per_step") for order in p[1:])
            if mode == "per_step":
                assert len(set(tuple(order[0].tolist()) for order in p[1:])) == depth
            # Verify that tracking follows the content, including after a shuffle.
            ids = [torch.arange(c.N).view(1, -1, 1).expand(4, -1, 1)]
            for order in p:
                ids.append(c.permute(ids[-1], order))
            assert all((v == 117).all() for _, v in c.region(ids[1:], p, 117))
            orders = [q[:1] for q in p]
            inputs = c.encode(samples[:1])
            with torch.profiler.profile(activities=[torch.profiler.ProfilerActivity.CPU],
                                        with_flops=True) as prof:
                field.decode(field.trace(inputs, orders)[-1])
            ops = {e.key: e.flops for e in prof.key_averages() if e.flops}
            dense = sum(ops.get(k, 0) for k in ("aten::mm", "aten::addmm"))
            expected = c.N*(4*48 + depth*(48*4 + 8*48)) + 48*32 + 32*9
            assert dense == 2*expected, ops
            print(depth, mode, "dense MACs", expected, "profiled FLOPs", ops)
    print("Verified all 87,376 chains, split sizes, routing and compute.")


if __name__ == "__main__":
    check()
