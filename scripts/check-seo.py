#!/usr/bin/env python3
"""Usage: python3 scripts/check-seo.py _site   (requires lxml)."""
from collections import Counter
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
from lxml import etree, html


def urls(root, name):
    result = {}
    for node in etree.parse(str(root / name)).getroot():
        loc = node.findtext('{*}loc')
        assert loc.startswith('https://') and loc not in result, (name, loc)
        result[loc] = {link.get("hreflang"): link.get("href")
                       for link in node.findall('{*}link')}
    return result


def local(root, url):
    path = urlsplit(url).path.lstrip('/')
    if not path or path.endswith('/'):
        path += 'index.html'
    for name in (unquote(path), path):
        if (root / name).is_file():
            return root / name
    raise ValueError(f"Missing file for {url}")


def check(root):
    main = urls(root, 'sitemap.xml')
    translated = urls(root, 'sitemap_i18n.xml')
    notes = urls(root, 'sitemap_notes.xml')
    assert main and notes and not (main.keys() & notes.keys())
    assert translated.keys() <= main.keys(), translated.keys() - main.keys()
    entries = {**main, **translated, **notes}
    root_url = "https://" + (root / "CNAME").read_text().strip()
    assert all(loc.startswith(root_url + "/") for loc in entries)
    assert all(root_url + prefix + "community/" in translated for prefix in ("/", "/zh/"))
    declared = set(re.findall(r"(?m)^Sitemap: (.+)$", (root / "robots.txt").read_text()))
    assert {root_url + "/" + x for x in ("sitemap.xml", "sitemap_notes.xml", "sitemap_i18n.xml")} <= declared
    titles = set()
    counts = Counter()
    for loc, alternates in entries.items():
        path = urlsplit(loc).path
        assert not path.startswith('/scripts/'), loc
        page = html.fromstring(local(root, loc).read_text(encoding="utf-8"))
        # Browser template content is inert until a script inserts it.
        for template in page.xpath('//template'):
            template.drop_tree()
        xp = page.xpath
        assert not xp('//meta[@http-equiv="refresh"]'), loc
        assert xp('//link[@rel="canonical"]/@href') == [loc], loc
        assert not any('noindex' in s.lower() for s in xp('//meta[@name="robots" or @name="googlebot"]/@content')), loc
        title = xp('//head/title/text()')
        assert len(title) == 1 and title[0].strip() and title[0] not in titles, (loc, title)
        assert all(title[0].count(suffix) <= 1 for suffix in ("| Yang Tan", "| 谭扬")), (loc, title)
        titles.add(title[0])
        assert len(xp('//h1')) == 1, loc
        assert len(xp('//script[@src="/portfolio/visits.js"]')) == 1, loc
        assert len(xp('//*[@id="visit-source"]')) == 1, loc
        assert len(xp('//header//button[@id="layoutSwitch"]')) == 1, loc
        sheets = xp('//head/link[@data-simple]/@href')
        switch = xp('//head/script[starts-with(@src,"/portfolio/simple/style.js")]/@src')
        assert sheets and len(switch) == 1, loc
        for asset in sheets + switch + ['/portfolio/simple/controls.css']:
            local(root, asset)
        counts['layout switches'] += 1
        if path in ('/timeline/', '/zh/timeline/'):
            events = xp('//*[@id="entries"]/li[@data-i]')
            assert events, loc
            for event in events:
                date = event.xpath('.//time/@datetime')
                assert len(date) == 1 and event.xpath('.//time/text()') == [date[0].replace('-', '.')], loc
                assert event.xpath('.//button/@data-gallery') == [event.get('data-i')] * 2, loc
            counts['timeline entries'] += len(events)
        descriptions = xp('//meta[@name="description"]/@content')
        assert len(descriptions) == 1, loc
        desc = descriptions[0].strip()
        assert desc and desc[0] not in '.。:：' and re.search(r'\w', desc), (loc, desc)
        for selector in ('@property="og:description"', '@name="twitter:description"'):
            assert xp(f'//meta[{selector}]/@content') == [desc], loc
        actual = {link.get('hreflang'): link.get('href') for link in xp('//link[@hreflang]')}
        assert actual == alternates, (loc, actual, alternates)
        if actual:
            assert actual[page.get('lang')] == loc, loc
            assert actual['x-default'] == actual['en'], loc
            assert entries[actual['zh-CN']] == entries[actual['en']] == actual, loc
            counts['paired URLs'] += 1
        graph = []
        for block in xp('//script[@type="application/ld+json"]/text()'):
            data = json.loads(block)
            graph.extend(data if isinstance(data, list) else data.get('@graph', [data]))
        assert graph, loc
        if loc in notes:
            counts['notes'] += 1
        match = re.fullmatch(r'/(?:zh/)?blogs/([^/]+)/', path)
        if match:
            counts['articles'] += 1
            ids = xp('//@id')
            assert len(ids) == len(set(ids)), (loc, "duplicate anchor")
            for href in xp('//div[@class="jump12"]//a/@href'):
                assert href.startswith('#') and unquote(href[1:]) in ids, (loc, href)
            assert actual and loc in translated
            blog = [item for item in graph if item.get('@type') == 'BlogPosting']
            assert len(blog) == 1 and blog[0]['url'] == loc, loc
            if path.startswith('/zh/'):
                assert re.search('[一-龥]', title[0].split('|')[0]), (loc, title)
            for img in xp('//meta[@property="og:image"]/@content'):
                if urlsplit(img).netloc == urlsplit(loc).netloc:
                    local(root, img)
            for figure in xp('//figure[@id="paper-figure"]'):
                images = figure.xpath('.//img')
                assert images and figure.xpath('./figcaption/a[starts-with(@href,"https://")]'), loc
                for image in images:
                    src = image.get('src', '')
                    assert src.startswith('/portfolio/reader/figures/'), (loc, src)
                    assert image.get('alt') and image.getparent().get('href') == src, (loc, src)
                    assert local(root, src).stat().st_size > 0, (loc, src)
                    counts['article images'] += 1
            if match[1] in ('venusrem-harness', 'venusx'):
                assert xp('//table[@id="board"]/thead//th') and xp('//table[@id="board"]/tbody/tr'), loc
                # The fallback CSS hides both plots and controls. It must be inert with JS.
                fallback = xp('//link[contains(@href, "benchmark-static.css")]')
                assert len(fallback) == 1 and fallback[0].xpath('ancestor::noscript'), loc
                assert xp('//*[@id="figureChart"]') and xp('//*[@id="typeFilters"]'), loc
                counts['static boards'] += 1
        if path in ('/', '/zh/'):
            assert not xp('//img[not(@alt)]'), loc
            assert not xp('//a[starts-with(@href,"/projects/") or starts-with(@href,"/zh/projects/")]'), loc
            for srcset in xp('//picture/source/@srcset'):
                for src in srcset.split(','):
                    local(root, src.split()[0])
    print(f"Verified {len(entries)} URLs", dict(counts))


if __name__ == '__main__':
    check(Path(sys.argv[1] if len(sys.argv) > 1 else '_site'))
