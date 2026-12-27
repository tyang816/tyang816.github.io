"""Mirror the public HTML and search metadata for the offline SEO checks.
Usage: python scripts/crawl-site.py output-directory
"""
import concurrent.futures
import gzip
import http.client
import json
from pathlib import Path
import re
import sys
import threading
import time
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET

HOST = "tanyang.me"
BASE = "https://" + HOST
thread = threading.local()


def fetch(path):
    for attempt in range(3):
        try:
            if not getattr(thread, "conn", None):
                thread.conn = http.client.HTTPSConnection(HOST, timeout=20)
            headers = {"Accept-Encoding": "gzip", "User-Agent": "YangTanSiteAudit/1.0 (+https://tanyang.me/)"}
            thread.conn.request("GET", path, headers=headers)
            response = thread.conn.getresponse()
            data = response.read()
            if response.status in (429, 502, 503, 504):
                time.sleep(min(30, int(response.getheader("Retry-After", "2"))))
                raise OSError(response.status)
            if response.status != 200:
                raise ValueError(f"HTTP {response.status} {response.getheader('Location', '')}")
            if re.search(r"\b(noindex|none|nofollow)\b", response.getheader("X-Robots-Tag", ""), re.I):
                raise ValueError("X-Robots-Tag excludes page")
            if response.getheader("Content-Encoding", "") == "gzip":
                data = gzip.decompress(data)
            if path.endswith("/") and "text/html" not in response.getheader("Content-Type", ""):
                raise ValueError("Not HTML")
            return data
        except (OSError, http.client.HTTPException) as err:
            thread.conn = None
            if attempt == 2:
                raise
            time.sleep(1 + attempt)


def run(root):
    if root.exists() and any(root.iterdir()):
        raise ValueError("Choose a new or empty output directory")
    root.mkdir(parents=True, exist_ok=True)
    urls = set()
    robots = fetch("/robots.txt")
    (root / "robots.txt").write_bytes(robots)
    # GitHub Pages serves this domain but does not publish the CNAME file.
    (root / "CNAME").write_text(HOST, encoding="utf-8")
    maps = {"sitemap.xml", "sitemap_i18n.xml", "sitemap_notes.xml"}
    for name in sorted(maps):
        document = fetch("/" + name)
        (root / name).write_bytes(document)
        tree = ET.fromstring(document)
        locs = {n.findtext("{*}loc") for n in tree}
        print(name, len(locs), flush=True)
        urls.update(locs)

    def save(url):
        try:
            target = urlsplit(url)
            if target.netloc != HOST or target.scheme != "https" or target.query or target.fragment:
                raise ValueError("Unexpected sitemap URL")
            if not target.path.endswith("/"):
                raise ValueError("Expected a public HTML directory")
            local_path = unquote(target.path).lstrip("/")
            destination = root / local_path / "index.html"
            if root.resolve() not in destination.resolve().parents or "\\" in local_path or ".." in local_path.split("/"):
                raise ValueError("Invalid destination")
            data = fetch(target.path)
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)
        except Exception as exc:
            return url, str(exc)

    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for num, failure in enumerate(pool.map(save, sorted(urls)), 1):
            if failure:
                failures.append(failure)
            if num % 100 == 0:
                print(num, "checked", len(failures), "errors", flush=True)
    (root / "errors.json").write_text(json.dumps(failures, indent=2), encoding="utf-8")
    print(len(urls), "checked", len(failures), "errors", failures[:3])
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    run(Path(sys.argv[1]))
