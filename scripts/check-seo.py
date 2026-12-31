#!/usr/bin/env python3
"""Validate a Jekyll build, or a downloaded mirror with --html-only (requires lxml)."""
import argparse
from collections import Counter, deque
import json
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit
from lxml import etree, html


def languages(links, loc):
    result = {}
    for link in links:
        lang = link.get('hreflang')
        assert lang and lang not in result and link.get('rel') == 'alternate', (loc, lang)
        result[lang] = link.get('href')
    return result


def urls(root, name):
    result = {}
    doc = etree.parse(str(root / name)).getroot()
    assert doc.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}urlset', name
    for node in doc.findall('{*}url'):
        loc = node.findtext('{*}loc')
        assert loc and loc.startswith('https://') and loc not in result, (name, loc)
        assert not urlsplit(loc).query and not urlsplit(loc).fragment, (name, loc)
        links = node.findall('{*}link')
        assert all(link.tag == '{http://www.w3.org/1999/xhtml}link' for link in links), (name, loc)
        result[loc] = languages(links, loc)
    return result


def local(root, url):
    path = urlsplit(url).path.lstrip('/')
    if not path or path.endswith('/'):
        path += 'index.html'
    for name in (unquote(path), path):
        if (root / name).is_file():
            return root / name
    raise ValueError(f"Missing file for {url}")


def check_robots(root, root_url, entries):
    robots = (root / 'robots.txt').read_text(encoding='utf-8')
    assert re.search(r'(?im)^User-agent:[ \t]*\*[ \t]*(?:#.*)?$', robots), 'Missing default crawler policy'
    declared = set(re.findall(r'(?im)^Sitemap:\s*(\S+)', robots))
    assert {root_url + "/" + x for x in ("sitemap.xml", "sitemap_notes.xml", "sitemap_i18n.xml")} <= declared
    # This site's policy keeps all public paths open, without bot-specific exceptions.
    for rule in re.findall(r'(?im)^Disallow:[ \t]*([^\s#]+)', robots):
        pattern = re.escape(rule.rstrip('$')).replace(r'\*', '.*') + ('$' if rule.endswith('$') else '')
        blocked = [loc for loc in entries if re.match(pattern, urlsplit(loc).path)]
        assert not blocked, ('robots.txt blocks published URLs', rule, blocked[:3])


def check_inventory(root, listed):
    # Check in both directions. A missing sitemap entry used to skip every other test.
    for file in root.rglob('*.html'):
        if file in listed:
            continue
        name = file.relative_to(root).as_posix()
        if name == '404.html' or re.fullmatch(r'google[0-9a-f]+\.html', name):
            continue
        page = html.fromstring(file.read_text(encoding='utf-8'))
        assert any(m.get('http-equiv', '').lower() == 'refresh' and
                   re.search(r'(?i)\burl\s*=\s*\S', m.get('content', ''))
                   for m in page.xpath('//head/meta')), ('HTML missing from sitemap.xml', name)


def static_links(page, loc, root_url):
    # Resolve relative and encoded paths as the browser does, without JS.
    links = set()
    for anchor in page.xpath('//a[@href][not(ancestor-or-self::*[@hidden or @aria-hidden="true" or self::dialog])]'):
        if 'nofollow' in anchor.get('rel', '').lower().split():
            continue
        url = urljoin(loc, anchor.get('href'))
        if url.startswith(root_url + '/'):
            links.add(unquote(urlsplit(url).path))
    return links


def check_distances(links):
    directories = {'/sitemap/', '/zh/sitemap/'}
    assert directories | {'/', '/zh/'} <= links.keys(), 'Missing home pages or HTML directories'
    for start in ('/', '/zh/'):
        assert directories <= links[start], (start, 'Missing static directory links')
        depth = {start: 0}
        queue = deque([start])
        while queue:
            path = queue.popleft()
            for target in links[path]:
                if target in links and target not in depth:
                    depth[target] = depth[path] + 1
                    queue.append(target)
        missing = links.keys() - depth.keys()
        assert not missing, (start, 'Not reachable without JavaScript', len(missing), sorted(missing)[:4])
        far = [path for path, n in depth.items() if n > 3]
        assert not far, (start, 'More than three links away', len(far), far[:4])
        print(f"Static links from {start}: {len(depth)} URLs, max depth {max(depth.values())}")


def check_metadata(page, loc, titles, descriptions):
    def field(selector):
        nodes = page.xpath('//head/' + selector)
        assert len(nodes) == 1, (loc, 'Expected exactly one', selector)
        node = nodes[0]
        value = (node.text_content() if node.tag == 'title' else node.get('content', '')).strip()
        assert re.search(r'\w', value), (loc, selector, 'Missing text')
        assert not re.search(r'{{|{%|\uFFFD|Liquid (?:error|syntax error)', value), (loc, value)
        return value

    title = field('title')
    desc = field('meta[@name="description"]')
    keywords = field('meta[@name="keywords"]')
    assert title not in titles and desc not in descriptions, ('Duplicate title or description', loc, title, desc)
    titles.add(title)
    descriptions.add(desc)
    assert not re.search(r'(?:\.{3}|…)\s*(?:\||$)', title), ('Truncated title', loc, title)
    assert all(title.count(suffix) <= 1 for suffix in ("| Yang Tan", "| 谭扬")), (loc, title)
    assert desc[0] not in '.。:：', (loc, desc)
    assert all(k.strip() for k in re.split('[,，]', keywords)), (loc, 'Empty keyword', keywords)
    assert field('meta[@property="og:url"]') == loc, ('Open Graph URL', loc)
    for prop, expected in [('title', title), ('description', desc)]:
        assert field(f'meta[@property="og:{prop}"]') == expected, (loc, 'Open Graph', prop)
        assert field(f'meta[@name="twitter:{prop}"]') == expected, (loc, 'Twitter', prop)
    return title


def check_sources(source, paths):
    """Compare live URLs with the explicit permalink convention in this repository."""
    expected = {}
    for folder in ('_pages', '_posts', 'blogs'):
        for file in (source / folder).rglob('*'):
            if file.suffix not in ('.md', '.markdown', '.html'):
                continue
            doc = file.read_text(encoding='utf-8-sig')
            if not doc.startswith('---\n'):
                continue
            front = doc.split('\n---', 1)[0]
            if not re.search(r'^layout:[ \t]*[\'"]?(?:pixel-|post\b)', front, re.M):
                continue
            if re.search(r'^(?:redirect_to:|(?:sitemap|published):\s*false|robots:.*noindex)', front, re.M):
                continue
            match = re.search(r'^permalink:[ \t]*[\'"]?(/[^\s\'"]*)', front, re.M)
            assert match, ('Expected a permalink', file)
            key = unquote(match[1])
            assert key not in expected, ('Duplicate permalink', key, file, expected.get(key))
            expected[key] = file
    missing = expected.keys() - paths
    assert not missing, ('Missing public source pages', sorted(missing)[:4])
    print(f"Verified {len(expected)} source permalinks")


def check(root, html_only=False, source=None):
    main = urls(root, 'sitemap.xml')
    translated = urls(root, 'sitemap_i18n.xml')
    notes = urls(root, 'sitemap_notes.xml')
    assert translated and notes and not (translated.keys() & notes.keys())
    entries = {**translated, **notes}
    assert main.keys() == entries.keys(), ('Sitemap URL mismatch', sorted(main.keys() ^ entries.keys())[:5])
    for loc, alternates in entries.items():
        assert main[loc] == alternates, ('Sitemap hreflang mismatch', loc)
    root_url = "https://" + (root / "CNAME").read_text().strip()
    assert all(loc.startswith(root_url + "/") for loc in entries)
    assert all(root_url + prefix + "community/" in translated for prefix in ("/", "/zh/"))
    check_robots(root, root_url, entries)
    titles = set()
    descriptions = set()
    listed = set()
    links = {}
    article_figures = {}
    counts = Counter()
    for loc, alternates in entries.items():
        path = urlsplit(loc).path
        assert not path.startswith('/scripts/'), loc
        file = local(root, loc)
        assert file not in listed, ('Multiple sitemap URLs for one file', loc)
        listed.add(file)
        page = html.fromstring(file.read_text(encoding="utf-8"))
        # Browser template content is inert until a script inserts it.
        for template in page.xpath('//template'):
            template.drop_tree()
        xp = page.xpath
        links[unquote(path)] = static_links(page, loc, root_url)
        assert not any(m.get('http-equiv', '').lower() == 'refresh' for m in xp('//meta')), loc
        assert xp('//head/link[@rel="canonical"]/@href') == [loc], loc
        for tag in xp('//meta[@name]'):
            if tag.get('name').lower() in ('robots', 'googlebot', 'bingbot', 'baiduspider'):
                assert not re.search(r'(?i)\b(noindex|nofollow|none)\b', tag.get('content', '')), loc
        title = check_metadata(page, loc, titles, descriptions)
        assert len(xp('//h1')) == 1, loc
        assert len(xp('//script[@src="/portfolio/visits.js"]')) == 1, loc
        assert len(xp('//*[@id="visit-source"]')) == 1, loc
        assert len(xp('//header//button[@id="layoutSwitch"]')) == 1, loc
        sheets = xp('//head/link[@data-simple]/@href')
        switch = xp('//head/script[starts-with(@src,"/portfolio/simple/style.js")]/@src')
        assert sheets and len(switch) == 1, loc
        if not html_only:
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
        actual = languages(xp('//head/link[@hreflang]'), loc)
        assert actual == alternates, (loc, actual, alternates)
        if path.startswith('/zh/') or root_url + '/zh' + path in entries:
            assert actual, ('Missing hreflang pair', loc)
        if actual:
            assert set(actual) == {'en', 'zh-CN', 'x-default'}, (loc, actual)
            assert actual['en'] != actual['zh-CN'] and actual.get(page.get('lang')) == loc, loc
            assert actual['x-default'] == actual['en'], loc
            assert entries[actual['zh-CN']] == entries[actual['en']] == actual, loc
            counts['paired URLs'] += 1
        graph = []
        for block in xp('//script[@type="application/ld+json"]/text()'):
            data = json.loads(block)
            graph.extend(data if isinstance(data, list) else data.get('@graph', [data]))
        assert graph, loc
        webpage = [n for n in graph if n.get('@id') == loc + '#webpage']
        assert len(webpage) == 1 and webpage[0].get('name') == title, ('JSON-LD page', loc)
        for key in ('description', 'keywords'):
            assert webpage[0].get(key) == xp('//head/meta[@name="' + key + '"]/@content')[0], (loc, key)
        if path not in ('/', '/zh/'):
            trail = [n for n in graph if n.get('@type') == 'BreadcrumbList']
            assert len(trail) == 1 and len(trail[0].get('itemListElement', [])) >= 2, ('Breadcrumbs', loc)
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
                assert re.search('[一-龥]', title.split('|')[0]), (loc, title)
            preview = xp('//meta[@property="og:image"]/@content')
            assert len(preview) == 1 and not preview[0].endswith('/images/profile.png'), ('Article image', loc)
            assert xp('//meta[@name="twitter:image"]/@content') == preview, loc
            assert blog[0].get('image') == preview[0], loc
            for img in preview:
                if not html_only and urlsplit(img).netloc == urlsplit(loc).netloc:
                    local(root, img)
            # A results plot and a model diagram often share a post. Check both
            # editions against the same set of full-size originals.
            figures = xp('//figure[contains(concat(" ", normalize-space(@class), " "), " paperOriginal ")]')
            originals = {f.get('id'): f.xpath('.//img/@src') for f in figures}
            paired = article_figures.setdefault(match[1], originals)
            assert all(originals) and originals == paired, (loc, 'Figure mismatch')
            if match[1] in ('prosst', 'venusrem', 'protssn'):
                assert {'architecture', 'paper-figure'} <= originals.keys(), (loc, 'Missing architecture or results')
                assert xp('//div[@class="jump12"]//a[@href="#architecture"]'), loc
            if match[1] == 'prosst':
                assert 'structure-tokenization' in originals, loc
            for figure in figures:
                images = figure.xpath('.//img')
                assert images and figure.xpath('./figcaption/a[starts-with(@href,"https://")]'), loc
                for image in images:
                    src = image.get('src', '')
                    assert src.startswith('/portfolio/reader/figures/'), (loc, src)
                    assert image.get('alt') and image.getparent().get('href') == src, (loc, src)
                    if not html_only:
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
            if not html_only:
                for srcset in xp('//picture/source/@srcset'):
                    for src in srcset.split(','):
                        local(root, src.split()[0])
    if source:
        check_sources(source, links.keys())
    check_inventory(root, listed)
    check_distances(links)
    # Each index should cover its whole edition, not just provide a path via pagination.
    for index in ('/sitemap/', '/zh/sitemap/'):
        expected = {p for p in links if p.startswith('/zh/') == index.startswith('/zh/')}
        missing = expected - links[index] - {index}
        assert not missing, ('Missing from HTML index', index, sorted(missing)[:4])
    print(f"Verified {len(entries)} URLs", dict(counts))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', nargs='?', type=Path, default=Path('_site'))
    parser.add_argument('--html-only', action='store_true', help='Skip asset file checks on HTML mirrors')
    parser.add_argument('--source', type=Path, help='Check published source permalinks against this mirror')
    args = parser.parse_args()
    check(args.root, args.html_only, args.source)
