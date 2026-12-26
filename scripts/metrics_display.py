"""Build the presentation fields for Jekyll from the public counter snapshots."""
import re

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
    vf = hf["projects"]["venusfactory"][0]
    overlap = {x["id"].lower() for x in vf["items"]} & {
        x["id"].lower() for x in datasets["items"]}
    out = dict(
        scholar=number(scholar["citations"]), stars=number(gh["stars"]),
        repos=number(gh["count"]), models=number(models["count"]),
        datasets=number(datasets["count"]), vf_overlap=number(len(overlap)),
        model_downloads=number(models["downloadsAllTime"]),
        dataset_downloads=number(datasets["downloadsAllTime"]),
        downloads=number(models["downloadsAllTime"] + datasets["downloadsAllTime"]),
        scholar_date=scholar["asOf"], gh_date=gh["asOf"], hf_date=hf["asOf"],
        vf_items=[])
    for item in sorted(vf["items"], key=lambda x: -x["downloadsAllTime"]):
        if not item["downloadsAllTime"]:
            continue
        # Build a fixed-origin link rather than accepting external URL schemes.
        repo = item["id"]
        if not re.fullmatch(r"AI4Protein/[A-Za-z0-9_][A-Za-z0-9._-]*", repo):
            raise ValueError("Unexpected VenusFactory dataset ID")
        out["vf_items"].append(dict(name=repo.split("/")[1],
                                    url="https://huggingface.co/datasets/" + repo,
                                    value=number(item["downloadsAllTime"])))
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
    return out


