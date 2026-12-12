"""Optional reachability check for public source records. Run from the repository root.
Use --retry previous.json to retry failures on a second pass. A 2xx response
does not verify content, the page number within a PDF, or technical applicability.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from functools import partial
import json
from pathlib import Path
import re
import subprocess
from threading import Semaphore
from urllib.parse import urlparse, urldefrag

def check(url, locks):
    # Limit parallel hits per origin and avoid downloading entire books or videos.
    with locks[urlparse(url).netloc]:
        with subprocess.Popen([
            "curl", "-s", "-L", "--proto", "=http,https", "--max-redirs", "5",
            "--connect-timeout", "8", "--max-time", "20", "--compressed",
            "-D", "-", "-o", "-", "--", url
        ], stdout=subprocess.PIPE) as response:
            data = response.stdout.read(35000)
            response.stdout.close()
        statuses = re.findall(rb"(?m)^HTTP/(?:1[.]\d|2|3) (\d+)[^\r\n]*", data)
        if response.returncode not in (0, 23) or not statuses:
            return 0
        return int(statuses[-1])

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--retry", type=Path)
    args = parser.parse_args()
    refs = json.loads(subprocess.check_output(["node", "--input-type=module", "-e",
        "import {SOURCES} from './dist/catalog.js'; console.log(JSON.stringify(SOURCES))"]))
    urls = defaultdict(list)
    for ref in refs:
        url = urldefrag(ref["url"])[0]
        if urlparse(url).scheme not in ("http", "https"):
            raise ValueError(ref["id"])
        urls[url].append(ref["id"])
    codes = {}
    if args.retry:
        codes = {r["url"]:r["status"] for r in json.loads(args.retry.read_text())["documents"]
                 if 200 <= r["status"] < 300 and r["url"] in urls}
    locks = {urlparse(u).netloc:Semaphore(2) for u in urls}
    remaining = sorted(set(urls) - set(codes))
    # Interleave hosts so one publisher cannot block the whole queue.
    position = Counter()
    def order(url):
        host = urlparse(url).netloc
        position[host] += 1
        return position[host]
    remaining.sort(key=order)
    with ThreadPoolExecutor(max_workers=12) as pool:
        codes.update(zip(remaining, pool.map(partial(check, locks=locks), remaining)))
    docs = [dict(ids=urls[u],url=u,status=codes[u]) for u in sorted(urls)]
    print(json.dumps(dict(statuses=Counter(codes.values()), documents=docs),indent=2))

if __name__ == "__main__":
    main()
