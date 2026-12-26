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
                patch.object(m.Path, "write_text") as write:
            with self.assertRaises(TimeoutError):
                m.refresh(m.Path("."), "scholar", "today")
            write.assert_not_called()


if __name__ == "__main__":
    unittest.main()
