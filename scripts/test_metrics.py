"""Run offline with python -B -m unittest discover -s <script-directory>."""
import json
import unittest
from unittest.mock import patch

import update_metrics as m


class MetricsTest(unittest.TestCase):
    def test_scholar_uses_all_not_recent(self):
        profile = {"scholar": {"url": "test"}}
        page = """<div id="gsc_prf_in">Yang Tan</div>
          <table id="gsc_rsb_st"><thead><tr><th></th><th>All</th></tr></thead>
          <tbody><tr><td><a>Citations</a></td><td>1,024</td><td>940</td></tr>
          </tbody></table>"""
        with patch.object(m, "get", return_value=(page, "")):
            m.scholar(profile, "today")
        for bad in ("<div>blocked</div>", page.replace("1,024", "0"), page.replace("Yang", "X")):
            with patch.object(m, "get", return_value=(bad, "")), self.assertRaises(ValueError):
                m.scholar(profile, "tomorrow")
        self.assertEqual(profile["scholar"]["citations"], 1024)
        self.assertEqual(profile["scholar"]["asOf"], "today")

    def test_all_pages_and_origin(self):
        url = m.GH + "repos"
        with patch.object(m, "get", side_effect=[
                ("[1]", '<' + url + '?page=2>; rel="next"'), ("[2]", "")]):
            self.assertEqual(list(m.listing(url)), [1, 2])
        with patch.object(m, "get", return_value=("[1]", '<https://elsewhere.test/>; rel="next"')):
            with self.assertRaises(ValueError):
                list(m.listing(url))

    def test_repository_renames_count_once(self):
        def repo(name):
            return {"full_name": name, "stargazers_count": 2, "private": False}
        profile = {"github": {"count": 3}}
        projects = {"one": [{"url": "https://github.com/team/old"}]}
        with patch.object(m, "listing", side_effect=[
                [repo(m.USER + "/test")], [repo(m.ORG + "/test")]]), \
                patch.object(m, "names", return_value=["team/old", "Team/New"]), \
                patch.object(m, "get", return_value=(json.dumps(repo("team/New")), "")):
            m.github(profile, projects, "today")
        self.assertEqual(profile["github"]["stars"], 6)
        self.assertEqual(projects["one"][0]["redirectedTo"], "https://github.com/team/New")

    def test_repository_redirect_keeps_auth_only_at_api_origin(self):
        request = m.Request(m.GH + "repos/owner/old")
        request.add_unredirected_header("Authorization", "Bearer test")
        redirect = m.GitHubRedirect()
        for url, expected in [(m.GH + "repositories/123", "Bearer test"),
                              ("https://example.org/", None),
                              ("http://api.github.com/repositories/123", None)]:
            target = redirect.redirect_request(request, None, 301, "", {}, url)
            self.assertEqual(target.get_header("Authorization"), expected)

    def test_verified_scholar_not_replaced_on_same_day(self):
        profile = {"scholar": {"citations": 23, "asOf": "today"}}
        with patch.object(m, "get") as get:
            m.scholar(profile, "today")
            get.assert_not_called()

    def test_hf_totals_and_scope(self):
        numbers = {"ownedCount": 1, "count": 2}
        stats = {"profile": {key: numbers.copy() for key in ("models", "datasets")},
                 "projects": {"venusfactory": [{"kind": "collection", "paperTag": "tag",
                                "itemCount": 1, "url": "url", "source": "tagged"}]}}
        def listing(url):
            author = m.USER if m.USER in url else "AI4Protein"
            return [{"id": author + "/repo", "downloadsAllTime": 120, "downloads": 2,
                     "likes": 0, "tags": ["tag"]}]
        with patch.object(m, "listing", side_effect=listing), \
                patch.object(m, "names", return_value=["AI4Protein/repo", "AI4Protein/repo"]):
            m.hf(stats, "today")
            self.assertEqual(stats["profile"]["models"]["downloadsAllTime"], 240)
            self.assertEqual(stats["profile"]["datasets"]["downloadsAllTime"], 240)
            self.assertEqual(stats["projects"]["venusfactory"][0]["downloadsAllTime"], 120)
            stats["profile"]["models"]["count"] = 3
            with self.assertRaisesRegex(ValueError, "scope shrank"):
                m.hf(stats, "tomorrow")
            self.assertEqual(stats["asOf"], "today")

    def test_failed_fetch_never_replaces_last_successful_file(self):
        raw = json.dumps({"scholar": {"citations": 32, "url": "test"}}).encode()
        with patch.object(m.Path, "read_bytes", return_value=raw), \
                patch.object(m, "get", side_effect=TimeoutError), \
                patch.object(m.Path, "write_bytes") as write:
            with self.assertRaises(TimeoutError):
                m.refresh(m.Path("."), "scholar", "today")
            write.assert_not_called()

    def test_hf_full_series_and_distinct_profile(self):
        stats = {"profile": {k: {"ownedCount": 1, "count": 1} for k in ("models", "datasets")},
                 "projects": {"prosst": [{"kind": "model", "url": m.HF + "models"}],
                              "venusx": [{"kind": "collection", "url": m.HF + "datasets",
                                          "source": "collection"}]}}

        def listing(url):
            if "author=tyang816" in url:
                # Same ID, two namespaces.
                rows = [("tyang816/VenusX_demo", 7)]
            elif "/models?" in url:
                rows = [("AI4Protein/ProSST-2048", 10), ("AI4Protein/ProSSTX-2048-1", 20),
                        ("AI4Protein/ProSST-NO_R2S", 30), ("AI4Protein/ProSSTother", 100)]
            else:
                rows = [("AI4Protein/VenusX_1", 3), ("AI4Protein/VenusX_2", 5)]
            return [dict(id=repo, downloadsAllTime=value, downloads=1, likes=0)
                    for repo, value in rows]

        collection = {"upvotes": 0, "items": [{"type": "dataset", "id": "AI4Protein/VenusX_1"}]}
        with patch.object(m, "listing", side_effect=listing), \
                patch.object(m, "names", side_effect=lambda path: [
                    "AI4Protein/PROSST-2048" if "models" in path else "AI4Protein/VenusX_1"]), \
                patch.object(m, "get", return_value=(json.dumps(collection), "")), \
                patch("builtins.print") as notices:
            m.hf(stats, "today")
            m.hf(stats, "tomorrow")
        self.assertIn("AI4Protein/ProSSTX-2048-1", str(notices.call_args_list))
        self.assertEqual(stats["profile"]["models"]["downloadsAllTime"], 67)
        self.assertEqual(stats["profile"]["datasets"]["downloadsAllTime"], 15)
        self.assertEqual(stats["profile"]["models"]["projectOnlyCount"], 2)
        self.assertEqual(stats["profile"]["datasets"]["projectOnlyCount"], 1)
        self.assertEqual(stats["projects"]["prosst"][0]["downloadsAllTime"], 60)
        self.assertEqual(stats["projects"]["venusx"][0]["itemCount"], 3)
        self.assertEqual(stats["coverage"]["AI4Protein"]["downloadsAllTime"], 168)
        self.assertFalse(stats["coverage"]["AI4Protein"]["unassigned"][0]["included"])

    def test_hf_rejects_missing_member_even_when_count_stays_level(self):
        row = {"kind": "model", "url": m.HF, "items": [{"id": "AI4Protein/ProSST-2048"}]}
        catalog = {("model", "ai4protein/prosst-128"):
                   {"id": "AI4Protein/ProSST-128", "downloadsAllTime": 2}}
        with self.assertRaisesRegex(ValueError, "Incomplete Hub group"):
            m.hf_project("prosst", row, catalog, "today")

    def test_published_hf_snapshot_is_consistent(self):
        root = m.Path(__file__).resolve().parents[1] / "_data" / "metrics"

        def load(name):
            return json.loads((root / (name + ".json")).read_bytes())

        stats = load("hf-stats")
        shown = m.display(load("profile"), load("git-stats"), stats)
        profile = {}
        for kind in ("model", "dataset"):
            part = stats["profile"][kind + "s"]
            values = {(kind, x["id"].casefold()): x["downloadsAllTime"] for x in part["items"]}
            self.assertEqual(len(values), part["count"])
            self.assertEqual(sum(values.values()), part["downloadsAllTime"])
            profile.update(values)
        self.assertEqual(shown["downloads"], f"{sum(profile.values()):,}")
        for owner, data in stats["coverage"].items():
            public = {k: v for k, v in profile.items() if k[1].startswith(owner.casefold() + "/")}
            for item in data["unassigned"]:
                key = (item["kind"], item["id"].casefold())
                self.assertEqual(item["included"], key in public)
                public[key] = item["downloadsAllTime"]
            self.assertEqual(len(public), data["models"] + data["datasets"])
            self.assertEqual(sum(public.values()), data["downloadsAllTime"])
        for slug, records in stats["projects"].items():
            for row, key in zip(records, shown["hf_projects"][slug], strict=True):
                items = row.get("items", [row])
                ids = {(x["kind"], x["id"].casefold()) for x in items}
                self.assertEqual(len(ids), row.get("itemCount", 1), key)
                total = sum(profile[k] for k in ids)
                self.assertEqual(total, shown[key]["raw"], key)
                self.assertEqual(shown[key]["visible"], total > 0, key)
        prosst = stats["projects"]["prosst"][0]
        self.assertTrue(any("ProSSTX-" in x["id"] for x in prosst["items"]))
        self.assertGreaterEqual(prosst["itemCount"], 15)
        self.assertTrue(shown["dataset_venusfactory2"]["shared"])
        self.assertEqual(shown, load("display"))


if __name__ == "__main__":
    unittest.main()
