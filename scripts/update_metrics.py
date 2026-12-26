"""Refresh public counters. Install lxml and pass --data-dir with the published JSON files."""
import argparse
import json
import os
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen

from lxml import html
from metrics_display import display


GH = "https://api.github.com/"
HF = "https://huggingface.co/"
RAW = "https://raw.githubusercontent.com/tyang816/tyang816/main/"
EXPAND = "?expand=downloadsAllTime&expand=downloads&expand=likes"
USER, ORG = "tyang816", "SpiriteinTech"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def count(value):
    require(type(value) is int and value >= 0, "Missing or invalid count")
    return value


class GitHubRedirect(HTTPRedirectHandler):
    """Keep the token on GitHub API repository renames, never across origins."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        target = super().redirect_request(req, fp, code, msg, headers, newurl)
        if target is not None and newurl.startswith(GH):
            token = req.get_header("Authorization")
            if token:
                target.add_unredirected_header("Authorization", token)
        return target


def get(url):
    request = Request(url, headers={"User-Agent": "tyang816.github.io/metrics"})
    fetch = urlopen
    if url.startswith(GH) and os.getenv("GITHUB_TOKEN"):
        fetch = build_opener(GitHubRedirect()).open
        request.add_unredirected_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    for attempt in range(3):
        try:
            with fetch(request, timeout=20) as response:
                require(response.status == 200, "Incomplete response")
                # Scholar sometimes serves Latin-1 names in the English profile.
                # Only its verified ASCII identity, table labels and count are read.
                body = response.read()
                if url.startswith("https://scholar.google.com/"):
                    text = body.decode(response.headers.get_content_charset() or "utf-8",
                                       errors="replace")
                else:
                    text = body.decode("utf-8-sig")
                return text, response.headers.get("Link", "")
        except OSError as exc:
            if attempt == 2 or getattr(exc, "code", 500) in (400, 401, 403, 404):
                raise
            time.sleep(2 ** attempt)


def listing(url):
    """Read ALL pages. Do not forward credentials to URLs in arbitrary Link headers."""
    origin = urlsplit(url)
    seen = set()
    while url:
        target = urlsplit(url)
        require(url not in seen and len(seen) < 100 and
                (target.scheme, target.netloc, target.path) ==
                (origin.scheme, origin.netloc, origin.path), "Invalid pagination")
        seen.add(url)
        text, links = get(url)
        rows = json.loads(text)
        require(isinstance(rows, list), "Expected list from " + url)
        yield from rows
        nxt = re.search(r'<([^>]+)>\s*;\s*rel="?next\b', links)
        require(nxt or not re.search(r'rel="?next\b', links), "Unreadable next page")
        url = urljoin(url, nxt[1]) if nxt else None


def names(filename):
    text = get(RAW + filename)[0]
    rows = [line.strip() for line in text.splitlines()
            if line.strip() and not line.lstrip().startswith("#")]
    require(rows and all(re.fullmatch(r"[\w.-]+/[\w.-]+", r) and
                         not set(r.split("/")) & {".", ".."} for r in rows),
            "Invalid profile list: " + filename)
    return rows


def scholar(profile, date):
    row = profile["scholar"]
    if row.get("asOf") == date and row.get("citations", 0) > 0:
        print("Scholar already verified for " + date)
        return
    doc = html.fromstring(get(row["url"])[0])
    require(doc.xpath('normalize-space(//*[@id="gsc_prf_in"])') == "Yang Tan",
            "Scholar profile unavailable or identity mismatch")
    table = doc.get_element_by_id("gsc_rsb_st")
    require(table.xpath("normalize-space(thead/tr/th[2])") == "All", "Unknown Scholar layout")
    cells = table.xpath('tbody/tr[normalize-space(td[1])="Citations"]/td[2]')
    require(len(cells) == 1, "Missing Scholar all-time citations")
    value = int(cells[0].text_content().strip().replace(",", ""))
    require(value > 0, "Empty Scholar citations")
    row.update(citations=value, asOf=date)


def github(profile, projects, date):
    stats = profile["github"]
    cache, items = {}, {}

    def remember(raw, requested):
        repo = raw["full_name"]
        require(raw["private"] is False and re.fullmatch(r"[\w.-]+/[\w.-]+", repo),
                "Unexpected repository: " + requested)
        key = repo.casefold()
        cache.setdefault(key, dict(repo=repo, stars=count(raw["stargazers_count"]),
                                   url="https://github.com/" + repo, asOf=date))
        cache[requested.casefold()] = cache[key]
        return cache[key]

    def resolve(repo):
        if repo.casefold() not in cache:
            remember(json.loads(get(GH + "repos/" + repo)[0]), repo)
        return cache[repo.casefold()]

    for owner, path in [(USER, "users/" + USER + "/repos?per_page=100"),
                        (ORG, "orgs/" + ORG + "/repos?type=public&per_page=100")]:
        for raw in listing(GH + path):
            name = raw["full_name"]
            require(name.split("/")[0].lower() == owner.lower(), "Unexpected GitHub owner")
            items[name.casefold()] = dict(group=owner, **remember(raw, name))
        require(any(i["group"] == owner for i in items.values()), "Empty owner " + owner)

    for name in names("extra_github_repos.txt"):
        row = resolve(name)
        items.setdefault(row["repo"].casefold(), dict(group="extra", listed=name, **row))
    total = sum(item["stars"] for item in items.values())
    require(total > 0 and len(items) >= stats["count"],
            "GitHub scope shrank, verify removed repositories")
    for records in projects.values():
        for record in records:
            name = urlsplit(record["url"]).path.strip("/")
            try:
                item = resolve(name)
            except HTTPError as exc:
                if exc.code == 404 and record.get("stars") is None:
                    continue  # No public figure was ever shown for this project.
                raise
            record.update(stars=item["stars"], asOf=date, source=item["url"])
            record.pop("error", None)
            if "repo" in record:
                record["repo"] = item["repo"]
            if item["repo"].lower() != name.lower():
                record["redirectedTo"] = item["url"]
            else:
                record.pop("redirectedTo", None)
    stats.pop("badge", None)  # The external profile badge can lag behind the API.
    stats.update(stars=total, count=len(items), asOf=date, items=list(items.values()))


def hf(stats, date):
    catalog = {}
    for kind in ("model", "dataset"):
        part = stats["profile"][kind + "s"]
        extra = names("extra_hf_" + kind + "s.txt")
        owned = []
        authors = dict.fromkeys([USER, "AI4Protein"] + [r.split("/")[0] for r in extra])
        for author in authors:
            url = HF + "api/" + kind + "s?author=" + author + "&" + EXPAND[1:]
            for raw in listing(url):
                repo = raw["id"]
                require(repo.split("/")[0].lower() == author.lower(), "Unexpected Hub owner")
                value = count(raw["downloadsAllTime"])
                require(value >= count(raw["downloads"]), "Hub count below 30-day count")
                catalog[kind, repo.casefold()] = dict(
                    id=repo, kind=kind, asOf=date, listing=url, downloadsAllTime=value,
                    url=HF + ("datasets/" if kind == "dataset" else "") + repo,
                    source=HF + "api/" + kind + "s/" + repo + EXPAND, likes=count(raw["likes"]))
                if author == USER:
                    owned.append(repo)
        ids = dict.fromkeys(name.casefold() for name in owned + extra)
        rows = [catalog[kind, name] for name in ids]
        total = sum(i["downloadsAllTime"] for i in rows)
        n_owned = len(set(name.casefold() for name in owned))
        require(n_owned >= part["ownedCount"] and len(rows) >= part["count"] and total > 0,
                "Hub " + kind + " scope shrank, verify the repository list")
        part.update(items=rows, downloadsAllTime=total, count=len(rows), ownedCount=n_owned,
                    extraCount=len(rows) - n_owned, unresolved=[])

    for records in stats["projects"].values():
        for row in records:
            if row["kind"] != "collection":
                item = catalog[row["kind"], row["id"].casefold()]
                row.update(asOf=date, downloadsAllTime=item["downloadsAllTime"], likes=item["likes"])
                continue
            members = {}
            if "paperTag" in row:
                # VenusFactory is limited to datasets tagged with its own paper.
                for raw in listing(row["source"]):
                    repo = raw["id"]
                    require(repo.startswith("AI4Protein/") and row["paperTag"] in raw["tags"],
                            "Unexpected paper-tagged dataset")
                    members[repo.casefold()] = dict(
                        id=repo, url=HF + "datasets/" + repo, kind="dataset", asOf=date,
                        source=HF + "api/datasets/" + repo + "?expand=downloadsAllTime&expand=tags&expand=likes",
                        downloadsAllTime=count(raw["downloadsAllTime"]), likes=count(raw["likes"]),
                        paperTag=row["paperTag"])
            else:
                collection = json.loads(get(row["source"])[0])
                row["upvotes"] = count(collection["upvotes"])
                for item in collection["items"]:
                    key = item["id"].casefold()
                    require(item["type"] == "dataset" and key.startswith("ai4protein/"),
                            "Unexpected Hub collection member")
                    members[key] = catalog["dataset", key]
            total = sum(item["downloadsAllTime"] for item in members.values())
            require(len(members) >= row["itemCount"] and total > 0,
                    "Incomplete collection: " + row["url"])
            row.update(items=list(members.values()), itemCount=len(members), asOf=date,
                       downloadsAllTime=total)
    stats["asOf"] = date


def refresh(root, source, date):
    def load(name):
        return json.loads((root / name).read_bytes())

    if source == "hf":
        stats = load("hf-stats.json")
        hf(stats, date)
        output = {"hf-stats.json": stats}
        if (root / "venusfactory-data.json").exists():
            vf = load("venusfactory-data.json")
            vf.update(asOf=date, venusfactory=stats["projects"]["venusfactory"],
                      venusfactory2=stats["projects"]["venusfactory2"])
            output["venusfactory-data.json"] = vf
    else:
        profile = load("profile.json")
        output = {"profile.json": profile}
        if source == "github":
            projects = load("git-stats.json")
            github(profile, projects, date)
            output["git-stats.json"] = projects
        else:
            scholar(profile, date)
    for name, data in output.items():
        target = root / name
        temp = target.with_suffix(".tmp")
        temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temp.replace(target)


def main():
    sources = ("scholar", "github", "hf")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", required=True, type=Path)
    parser.add_argument("--only", choices=sources)
    args = parser.parse_args()
    date = datetime.now(timezone(timedelta(hours=8))).date().isoformat()
    failed = False
    for source in ([args.only] if args.only else sources):
        try:
            refresh(args.data_dir, source, date)
            print(f"{source}: refreshed {date}")
        except Exception as exc:
            endpoint = urlsplit(exc.url).path if isinstance(exc, HTTPError) else ""
            print(f"::warning::{source} {endpoint}: {type(exc).__name__}: {exc}", file=sys.stderr)
            failed = True
    raw = [json.loads((args.data_dir / name).read_bytes())
           for name in ("profile.json", "git-stats.json", "hf-stats.json")]
    target = args.data_dir / 'display.json'
    payload = json.dumps(display(*raw), ensure_ascii=False, indent=2)
    target.write_text(payload + chr(10), encoding='utf-8')
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
