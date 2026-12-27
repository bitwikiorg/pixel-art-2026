"""Inspect experiment sources, compare two revisions or find the origin of a passage."""
import argparse
import csv
import difflib
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
ED = ROOT / "experiments/history/editions"
REVISIONS = json.loads((ED / "changes.json").read_bytes())
with (ED / "sources.tsv").open(encoding="utf-8") as stream:
    SOURCES = {(row["source"], row["blob"]): row for row in csv.DictReader(stream, delimiter="\t")}


@lru_cache(None)
def version(revision):
    change = REVISIONS[revision]
    parent = change["parent"]
    paths = version(parent).copy() if parent else {}
    for path, blob in change["changes"].items():
        if blob:
            paths[path] = blob
        else:
            paths.pop(path)
    return paths


@lru_cache(None)
def concordance(filename):
    return json.loads(filename.read_bytes())


@lru_cache(None)
def source(path, blob):
    row = SOURCES[path, blob]
    filename = ROOT / row["file"]
    if filename.parent == ED / "comparisons":
        table = concordance(filename)
        text = "".join(table["lines"][i] for i in table["files"][path][blob])
        data = text.encode("utf-8")
    else:
        data = filename.read_bytes()
    # Match Git's blob identifier, including the original line endings.
    if hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest() != blob:
        raise ValueError(f"Source differs from {blob} at {path}")
    return data.decode("utf-8")


def check():
    covered = set()
    for revision in REVISIONS:
        covered.update(version(revision).items())
    if len(REVISIONS) != 260 or len(SOURCES) != 346:
        raise ValueError("The pre-consolidation inventory is incomplete")
    if covered != set(SOURCES):
        raise ValueError("Revision inventory differs from source inventory")
    for (path, blob), row in SOURCES.items():
        if version(row["revision"])[path] != blob:
            raise ValueError(f"Incorrect source revision for {path}")
        source(path, blob)
    print(f"{len(REVISIONS)} revisions, {len(covered)} source versions verified")


def resolve(prefix):
    if prefix == "current":
        return prefix
    matches = [r for r in REVISIONS if r.startswith(prefix)]
    if len(matches) != 1:
        raise ValueError("Use a unique historical commit prefix or current")
    return matches[0]


def read(revision, path):
    if revision == "current":
        if not any(k == path for k, _ in SOURCES):
            raise ValueError("Unknown historical source path")
        return (ROOT / path).read_text(encoding="utf-8")
    if path not in version(revision):
        raise ValueError(f"{path} absent at {revision[:7]}")
    return source(path, version(revision)[path])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--find", metavar="TEXT")
    mode.add_argument("--list", metavar="PATH")
    mode.add_argument("--show", nargs=2, metavar=("REVISION", "PATH"))
    mode.add_argument("--diff", nargs=3, metavar=("BEFORE", "AFTER", "PATH"))
    args = parser.parse_args()
    if args.check:
        check()
    elif args.show:
        rev, path = args.show
        sys.stdout.write(read(resolve(rev), path))
    elif args.diff:
        before, after, path = args.diff
        old, new = (read(resolve(r), path).splitlines(keepends=True) for r in [before, after])
        sys.stdout.writelines(difflib.unified_diff(old, new, f"{before}/{path}", f"{after}/{path}"))
    else:
        found = set()
        for (path, blob), row in SOURCES.items():
            if args.list is not None:
                if path == args.list:
                    print(row["revision"], blob)
                continue
            for number, line in enumerate(source(path, blob).splitlines(), 1):
                if args.find.casefold() in line.casefold() and (path, line) not in found:
                    print(f"{row['revision'][:7]} {path}:{number} {line.strip()}")
                    found.add((path, line))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as error:
        sys.exit(str(error))
