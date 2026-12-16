"""Fetch just the instrument recordings in the score, validating their Git blob IDs."""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import time
from urllib.parse import quote
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / ".work" / "song-research"
LIBRARY = WORK / "samples"
INDEX = json.loads((HERE / "sources.json").read_text(encoding="utf-8"))


def sample_file(key: str) -> Path:
    source_path = INDEX["files"][key][1]
    return LIBRARY / (key + Path(source_path).suffix)


def fetch(key: str) -> str:
    lib, path, size, digest = INDEX["files"][key]
    local = sample_file(key)
    url = "https://raw.githubusercontent.com/" + INDEX["sources"][lib] + "/" + quote(path)

    def valid(data):
        header = f"blob {size}\0".encode("ascii")
        return len(data) == size and hashlib.sha1(header + data).hexdigest() == digest

    if local.exists() and valid(local.read_bytes()):
        return key
    for attempt in range(4):
        try:
            with urlopen(url, timeout=38) as response:
                data = response.read(size + 1)
            if not valid(data):
                raise ValueError("incorrect length or Git blob ID for " + path)
            tmp = local.with_suffix(".part")
            tmp.write_bytes(data)
            tmp.replace(local)
            return key
        except (OSError, ValueError) as err:
            if attempt == 3:
                raise RuntimeError(f"Cannot retrieve {url}: {err}") from err
            time.sleep(1 + 2 * attempt)
    raise AssertionError("unreachable")


def prepare(workers=6):
    LIBRARY.mkdir(exist_ok=True, parents=True)
    keys = list(INDEX["files"])
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for num, key in enumerate(pool.map(fetch, keys), 1):
            if num % 10 == 0 or num == len(keys):
                print("Verified", num, "/", len(keys), "samples.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-j", type=int, default=6)
    prepare(parser.parse_args().j)
