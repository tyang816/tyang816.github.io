"""Build the presentation fields for Jekyll from the public counter snapshots."""
import re
from collections import Counter

PROJECT_NAMES = {
    "prosst": "ProSST / ProSSTX", "prime": "Prime / ProPrime", "peta": "PETA",
    "ses-adapter": "SES-Adapter", "protsolm": "ProtSolM", "venusx": "VenusX",
    "venusvaccine": "VenusVaccine", "venusfactory": "VenusFactory",
    "venusfactory2": "VenusFactory2", "venusrem": "VenusREM",
    "venusrem-harness": "VenusREM-Harness", "venusmuthub": "VenusMutHub",
    "cpdiffusion": "CPDiffusion", "medchatzh": "MedChatZH", "protssn": "ProtSSN",
    "protlgn": "ProtLGN",
}


def hub_item(item):
    repo = item["id"]
    if not re.fullmatch(r"[\w-]+/[\w][\w.-]*", repo) or item["kind"] not in ("model", "dataset"):
        raise ValueError("Unexpected Hub item")
    path = "datasets/" if item["kind"] == "dataset" else ""
    return dict(name=repo, url="https://huggingface.co/" + path + repo,
                value=number(item["downloadsAllTime"]))


def key(slug, kind):
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise ValueError("Invalid project slug")
    return kind + "_" + slug.replace("-", "_")


def number(n):
    if type(n) is not int or n < 0:
        raise ValueError("Invalid metric")
    return f"{n:,}"


def display(profile, github, hf):
    """Return plain data for _data/metrics/display.json. No generated HTML."""
    scholar, gh = profile["scholar"], profile["github"]
    models, datasets = hf["profile"]["models"], hf["profile"]["datasets"]
    out = dict(
        scholar=number(scholar["citations"]), stars=number(gh["stars"]),
        repos=number(gh["count"]), models=number(models["count"]),
        datasets=number(datasets["count"]),
        model_downloads=number(models["downloadsAllTime"]),
        dataset_downloads=number(datasets["downloadsAllTime"]),
        downloads=number(models["downloadsAllTime"] + datasets["downloadsAllTime"]),
        scholar_date=scholar["asOf"], gh_date=gh["asOf"], hf_date=hf["asOf"],
        hf_projects={}, hf_groups=[], hf_singles=[], hf_accounts=[], hf_other=[], hf_excluded=[])

    def identity(item):
        return item["kind"], item["id"].casefold()

    uses = Counter(identity(item) for rows in hf["projects"].values()
                   for row in rows for item in row.get("items", [row]))
    out["hf_all"] = number(sum(a["downloadsAllTime"] for a in hf.get("coverage", {}).values()))
    for owner, info in hf.get("coverage", {}).items():
        out["hf_accounts"].append(dict(owner=owner, models=number(info["models"]),
                                       datasets=number(info["datasets"]),
                                       value=number(info["downloadsAllTime"])))
        for item in info["unassigned"]:
            if item["downloadsAllTime"]:
                out["hf_other" if item["included"] else "hf_excluded"].append(hub_item(item))
    for stat, groups in (("star", github), ("download", hf["projects"])):
        for slug, rows in groups.items():
            for row in rows:
                k = key(slug, "star" if stat == "star" else row["kind"])
                if k in out:
                    raise ValueError("Ambiguous metric " + k)
                n = row["stars" if stat == "star" else "downloadsAllTime"]
                out[k] = dict(raw=n, value=number(n) if n is not None else "",
                              date=row["asOf"], visible=n is not None and (stat == "star" or n > 0),
                              likes=number(row.get("likes") or 0),
                              size_label=number(row.get("itemCount", 0)))
                if stat == "download":
                    if not row["url"].startswith("https://huggingface.co/"):
                        raise ValueError("Unexpected Hub URL")
                    out["hf_projects"].setdefault(slug, []).append(k)
                    repos = row.get("items", [row])
                    out[k].update(label=PROJECT_NAMES.get(slug, slug), url=row["url"],
                                  model=row["kind"] == "model",
                                  shared=any(uses[identity(i)] > 1 for i in repos))
                    if row.get("items") and n:
                        items = sorted(row["items"], key=lambda x: (-x["downloadsAllTime"], x["id"]))
                        out[k]["members"] = [dict(hub_item(i), shared=uses[identity(i)] > 1)
                                             for i in items if i["downloadsAllTime"]]
                        out["hf_groups"].append(k)
                    elif n:
                        out["hf_singles"].append(k)
    out["hf_groups"].sort(key=lambda k: -out[k]["raw"])
    return out


