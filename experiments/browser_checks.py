"""Run with playwright and Chromium after the Jekyll build.
Usage: TFJS_PATH=/path/to/tf.min.js python experiments/browser_checks.py
Use the pinned TensorFlow.js 4.22.0 bundle. Optional SITE_DIR, BROWSER_PATH,
WEBGPU=1 (require a software WebGPU comparison in addition to CPU fallback).
"""

import json
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

BASE = "https://pixel.test/pixel-art-2026/"
ROOT = Path(__file__).resolve().parents[1]
SITE = Path(os.getenv("SITE_DIR", ROOT / "_site")).resolve()
TF = Path(os.environ["TFJS_PATH"]).resolve()
PAGES = {
    e["id"]: e["url"].lstrip("/")
    for e in json.loads((ROOT / "_data/experiments.json").read_text())
}


def serve(route):
    url = route.request.url
    if url == "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js":
        return route.fulfill(path=TF, content_type="application/javascript")
    if url.startswith(BASE):
        path = (SITE / urlsplit(url[len(BASE) :]).path).resolve()
        if path.is_dir():
            path /= "index.html"
        if path.is_file() and SITE in path.parents:
            return route.fulfill(path=path)
    route.abort()


def check_gpu(page, hardware_api):
    if not hardware_api:
        page.add_init_script("Object.defineProperty(navigator,'gpu',{value:undefined})")
    page.goto(BASE + PAGES["08"])

    def pixels(id):
        return page.eval_on_selector(
            "#" + id,
            """c=>Array.from(
            c.getContext('2d').getImageData(0,0,64,64).data.filter((_,i)=>i%4===0),
            x=>Number(x>0))""",
        )

    source = pixels("gpuSource")
    assert 0 < sum(source) < 4096
    for op in ("not", "dilate", "edge"):
        page.select_option("#gpuOp", op)
        assert page.text_content("#gpuCpu") == "—"
        page.click("#gpuRun")
        page.wait_for_function("!document.querySelector('#gpuRun').disabled")
        status = page.text_content("#gpuStatus")
        print(op, status[:105], flush=True)
        assert (
            "Outputs match exactly" if hardware_api else "CPU reference executed"
        ) in status
        result = pixels("gpuOutput")
        for i, value in enumerate(source):
            y, x = divmod(i, 64)
            patch = {
                source[r * 64 + c] if 0 <= r < 64 and 0 <= c < 64 else 0
                for r in range(y - 1, y + 2)
                for c in range(x - 1, x + 2)
            }
            expected = {"not": 1 - value, "dilate": max(patch), "edge": len(patch) > 1}
            assert result[i] == expected[op], (op, x, y)


def check(page, id):
    page.goto(BASE + PAGES[id])

    def text(name):
        return page.text_content("#" + name)

    def click(name):
        page.click("#" + name)

    def set_value(name, value):
        page.eval_on_selector(
            "#" + name,
            """(e,v)=>{e.value=v;
        for(const type of ['input','change']) e.dispatchEvent(new Event(type,{bubbles:true}))}""",
            value,
        )

    def image(name):
        return page.eval_on_selector("#" + name, "c=>c.toDataURL()")

    def bits(name):
        return page.eval_on_selector_all(
            "#" + name + " .binary-cell", "ns=>ns.map(n=>+n.classList.contains('on'))"
        )

    if id == "07":
        page.wait_for_function(
            "document.querySelector('#pairReadout').textContent.includes('A (')"
        )
        set_value("epochs", 5)
        set_value("recurrentSteps", 2)
        click("trainBtn")
        assert page.is_disabled("#neuralShuffle")
        page.wait_for_function(
            """!document.querySelector('#trainBtn').disabled &&
        document.querySelector('#neuralStatus').textContent.includes('trained ·')""",
            timeout=240000,
        )
        print("near, far", text("nearAcc"), text("farAcc"), flush=True)
        assert "133/288" in text("splitReport") and "204/384" in text("splitReport")
        assert "Both orders correct" in text("unseenPairs")
        pair = [text(n) for n in ("pairReadout", "truth", "distanceReadout")]
        before = image("neuralCanvas")
        click("neuralShuffle")
        page.wait_for_function(
            "b=>document.querySelector('#neuralCanvas').toDataURL()!==b", arg=before
        )
        assert pair == [text(n) for n in ("pairReadout", "truth", "distanceReadout")]
        click("neuralShuffle")
        page.wait_for_function(
            "b=>document.querySelector('#neuralCanvas').toDataURL()===b", arg=before
        )
        click("resetNeuralBtn")
        assert text("nearAcc") == text("farAcc") == "—"
        page.select_option("#samplingRecipe", "sampled")
        click("trainBtn")
        page.wait_for_function(
            """!document.querySelector('#trainBtn').disabled &&
            document.querySelector('#neuralStatus').textContent.includes('trained ·')""",
            timeout=240000,
        )
        assert text("splitReport").count("/128") == 2
        print("sampled near, far", text("nearAcc"), text("farAcc"), flush=True)
    elif id == "09":
        set_value("maskRate", 45)
        set_value("maskEpochs", 5)
        initial = image("maskOutput")
        click("maskTrain")
        page.wait_for_function(
            "document.querySelector('#maskLearned').textContent.includes('%')",
            timeout=240000,
        )
        print(
            "baseline, learned", text("maskBaseline"), text("maskLearned"), flush=True
        )
        assert image("maskOutput") != initial and "trained" in text("maskExampleStatus")
        assert page.locator("#maskReport tr").count() == 4
        assert "zero shared targets" in text("maskStatus")
        assert "50.0%" in text("maskReport")
        set_value("maskEpochs", 6)
        assert not text("maskReport")
        assert text("maskLearned") == text("maskBaseline") == "—"
        assert image("maskOutput") == initial and "baseline" in text(
            "maskExampleStatus"
        )
    elif id == "08":
        check_gpu(page, False)
    elif id == "01":
        page.fill("#carrierText", "TEST")
        click("carrierEncodeText")
        click("carrierDecode")
        src = bits("carrierSourceGrid")
        assert len(src) == 256 and src == bits("carrierDecodedGrid")
        assert "distance: 0" in text("carrierRoundTrip")
        page.click("#carrierSourceGrid button:first-child")
        assert not page.is_visible("#carrierDecodedGrid")
        click("carrierDecode")
        assert sum(a != b for a, b in zip(src, bits("carrierDecodedGrid"))) == 1
    elif id == "01C":
        set_value("colorA", "#ff0000")
        assert text("storedHex") == "#FF0000" and text("derivedLuminance") == "0.2126"
        for n in (4, 5):
            set_value("palettePixelCount", n)
            assert int(text("paletteIndexedBits")) == 96 + 2 * n
            assert int(text("paletteDirectBits")) == 24 * n
    elif id == "02":
        set_value("relNoise", 0)
        click("relTrials")
        assert "raw BER 0.00%" in text("relTrialStatus")
        set_value("relNoise", 5)
        click("relTrials")
        assert "raw BER 0.00%" not in text("relTrialStatus")
        page.fill("#relSeed", "3")
        assert "stale" in text("relTrialStatus")
    elif id == "03":
        click("memStore")
        start = bits("memCurrentGrid")
        click("memCorrupt")
        assert len(start) == 256 and start != bits("memCurrentGrid")
        assert "nearest stored match" in text("memCompare")
        click("memSweep")
        click("memConverge")
        assert start == bits("memCurrentGrid") and "distance 0" in text("memStatus")
        click("memReset")
        assert text("memPatternCount") == "0"
        assert "nearest stored match" not in text("memCompare")
    elif id == "04":
        totals = set()
        for preset in ("checker", "frame"):
            page.click('[data-motif-preset="' + preset + '"]')
            click("motifRun")
            src = bits("motifSourceGrid")
            assert len(src) == 256 and src == bits("motifDecodedGrid")
            assert "decode distance 0" in text("motifStatus")
            totals.add(text("motifStatus").split(" bits versus")[0].split()[-1])
        assert len(totals) == 2
    elif id == "05":
        page.click('[data-hv-preset="smile"]')
        page.select_option("#hvDim","256")
        assert "8/10" in text("hvComparison") and "96.1%" in text("hvComparison")
        click("hvRunSweep")
        assert len(text("hvSweep").strip().splitlines()) == 5
        page.click('[data-hv-preset="frame"]')
        assert "again" in text("hvSweep")
        page.fill("#hvX", "16")
        assert "whole coordinates" in text("hvQueryStatus")
        page.fill("#hvX", "4")
        assert "(4," in text("hvQueryStatus")
    elif id == "06":
        page.locator("#pixelUniverseCanvas").focus()
        page.keyboard.press("ArrowRight")
        position = text("pixelInspector").split(")")[0]
        assert "(4, 6" in position
        modes = page.locator("[data-pixel-mode]").all()
        assert len(modes) == 7
        for mode in modes:
            mode.click()
            assert text("pixelInspector").startswith(position)
            before = image("pixelUniverseCanvas")
            click("pixelUniverseStepBtn")
            after = image("pixelUniverseCanvas")
            assert text("pixelUniverseStep") == "1" and before != after
            click("pixelUniverseInject")
            assert after != image("pixelUniverseCanvas")
        click("pixelUniverseReset")
        assert text("pixelUniverseStep") == "0"
    elif id == "10":
        assert page.locator("#apparatus table").count() == 3
        assert not page.locator("#apparatus button").count()
        assert "49.1%" in text("apparatus") and "87.8%" in text("apparatus")
    elif id == "11":
        page.fill("#genomeSeed", "TEST-X")
        click("genomeGenerate")
        original = int(text("genomeHex"), 16)
        click("genomeMutate")
        expected = text("genomeHex")
        click("genomeGenerate")
        page.fill("#genomeSeed", "unapplied")
        click("genomeMutate")
        assert (original ^ int(text("genomeHex"), 16)).bit_count() == 1
        assert expected == text("genomeHex")
        page.fill("#genomeSeed", "TEST-X")
        intact = image("genomeCanvas")
        click("genomeDamage")
        assert image("genomeCanvas") != intact
        click("genomeRegenerate")
        assert image("genomeCanvas") == intact
        set_value("genomeInterpolate", 0)
        assert int(text("genomeHex"), 16) == original
    elif id == "12":
        click("organismGenerate")
        click("organismRun")
        score = float(text("organismScore"))
        click("organismRun")
        assert float(text("organismScore")) == score
        click("organismMutate")
        assert text("organismScore") == "—"
        expected = text("organismGenomeHex")
        click("organismGenerate")
        page.fill("#organismSeed", "unapplied")
        click("organismMutate")
        assert expected == text("organismGenomeHex")
        click("organismSelect")
        assert int(text("organismGeneration")) == 1 and text("organismHeldOut") != "—"
        page.fill("#organismWorldSeed", "new-world")
        assert text("organismScore") == text("organismHeldOut") == "—"
    elif id == "13":
        click("mathOrgPause")
        assert page.input_value("#mathOrgMode") == "fixed"
        start = text("mathOrgGenome")
        click("mathOrgMutate")
        changed = text("mathOrgGenome")
        assert changed != start
        click("mathOrgReset")
        assert text("mathOrgGenome") == changed
        page.select_option("#mathOrgMode", "equation")
        assert float(text("mathOrgH0")) == float(text("mathOrgH1")) == 0
        still = image("mathOrgCanvas")
        page.wait_for_timeout(150)
        assert still == image("mathOrgCanvas")
        click("mathOrgPause")
        page.wait_for_function(
            "b=>document.querySelector('#mathOrgCanvas').toDataURL()!==b", arg=still
        )
    elif id == "14":
        click("cellStep")
        assert "Tick 1 of 9" in text("cellStatus")
        click("cellRun")
        assert "0 mismatches" in text("cellStatus")
        def output():
            return page.locator("#cellTrace tr:last-child td").nth(3).inner_text()
        assert output() == "1"
        with page.expect_download() as download:
            click("cellSave")
        data = json.loads(download.value.path().read_text())
        assert data["field"] == data["control"] and data["field"][4][-1] == 1
        page.select_option("#cellCut", "2")
        assert page.is_disabled("#cellSave")
        click("cellRun")
        assert output() == "0"
        page.select_option("#cellCut", "0")
        page.select_option("#cellTwo", "relay")
        click("cellRun")
        assert output() == "0"
        click("cellReset")
        page.fill("#cellTape", "bad")
        assert page.is_disabled("#cellRun")
    elif id == "A1":
        click("stepBtn")
        after = image("fieldCanvas")
        click("damageBtn")
        assert image("fieldCanvas") != after
        with page.expect_download() as file:
            click("exportBtn")
        damaged = json.loads(file.value.path().read_text())
        assert damaged["operations"][-1] == {"type": "damage", "step": 1}
        assert len(damaged["field"]) == 32 * 32 * 8
        click("resetBtn")
        click("stepBtn")
        assert image("fieldCanvas") == after
        with page.expect_download() as file:
            click("exportBtn")
        payload = json.loads(file.value.path().read_text())
        assert (
            len(payload["operations"]) == 1 and payload["operations"][0]["count"] == 1
        )
        assert payload["steps"] == 1 and payload["metrics"]["coherence"] == text(
            "coherence"
        )
    else:
        raise AssertionError("Missing test for " + id)


def check_readers(page):
    page.set_viewport_size({"width": 390, "height": 860})
    page.goto(BASE + "research/")
    page.fill("[data-library-search]", "marker audit")
    assert page.locator("[data-research-tags]:visible").count() == 1
    page.click("[data-research-tags]:visible")
    assert page.url.endswith("/14-evidence/")
    assert page.locator("#pair-chart polyline").count() == 4
    page.locator("[data-chapter-index] summary").click()
    page.locator("[data-chapter-index] a").first.click()
    assert not page.locator("[data-chapter-index]").evaluate("n => n.open")
    fits = json.loads((ROOT / "_data/observations.json").read_text())["fits"]
    for seed in (7, 17, 29):
        rows = {f["mode"]: f["checks"] for f in fits if f["seed"] == seed}
        page.select_option("#trial", str(seed))
        for metric in ("both", "reverse", "correct"):
            page.select_option("#quantity", metric)
            for i in range(7):
                page.locator("#separation").fill(str(i + 2))
                expected = [rows[m][i][metric] for m in ("vector", "tensor", "transformer")]
                row = rows["tensor"][i]
                expected.insert(0, row["anchor" if metric == "correct" else "anchor_"+metric])
                shown = page.locator(".plot-values b").all_text_contents()
                assert len(shown) == len(expected)
                for actual, count in zip(shown, expected):
                    assert abs(float(actual.rstrip("%")) - count*100/row["n"]) < 0.00501
    page.set_viewport_size({"width": 1280, "height": 900})
    page.goto(BASE + "research/04-references/")
    total = page.locator(".publications article:visible").count()
    page.fill(".search-tools input", "Geirhos")
    assert page.locator(".publications article:visible").count() == 1
    page.locator(".chapter-rail ol a").first.click()
    assert page.locator(".publications article:visible").count() == total > 50
    print("Chapter index, references and 63 marker chart settings passed.")



def main():
    failures = []
    with sync_playwright() as runner:
        opts = dict(executable_path=os.getenv("BROWSER_PATH"), headless=True)
        browser = runner.chromium.launch(**opts, args=["--disable-gpu"])
        reader = browser.new_page(reduced_motion="reduce")
        reader.route("**/*", serve)
        check_readers(reader)
        reader.close()
        for id in PAGES:
            page = browser.new_page(reduced_motion="reduce")
            page.route("**/*", serve)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            try:
                check(page, id)
                assert not errors, errors
                print(id, "PASS", flush=True)
            except Exception as err:
                import traceback

                print(id, traceback.format_exc()[-650:], errors, flush=True)
                failures.append((id, str(err)[:100]))
            finally:
                page.close()
        browser.close()
        if os.getenv("WEBGPU") == "1":
            browser = runner.chromium.launch(
                **opts,
                args=[
                    "--enable-unsafe-webgpu",
                    "--use-angle=swiftshader",
                    "--enable-unsafe-swiftshader",
                    "--enable-features=Vulkan",
                    "--use-vulkan=swiftshader",
                ],
            )
            page = browser.new_page()
            page.route("**/*", serve)
            check_gpu(page, True)
            browser.close()
    if failures:
        raise AssertionError(failures)


if __name__ == "__main__":
    main()
