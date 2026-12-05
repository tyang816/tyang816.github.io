/* Notes hub — category chips + filters + year jump + pagination + cards. */
(function (global) {
  'use strict';

  var PAGE_SIZE = 20;

  var I18N = {
    en: {
      searchPlaceholder: 'Search notes…',
      empty: 'No matching notes.',
      fail: 'Failed to load notes index.',
      unknownYear: 'Unknown',
      allYears: 'All years',
      allProceedings: 'All',
      allCats: 'All',
      page: 'Page',
      of: 'of',
      prev: 'Newer',
      next: 'Older',
      showing: 'Showing',
      results: 'notes'
    },
    zh: {
      searchPlaceholder: '搜索笔记…',
      empty: '没有匹配的笔记。',
      fail: '无法加载笔记索引。',
      unknownYear: '未知',
      allYears: '全部年份',
      allProceedings: '全部',
      allCats: '全部',
      page: '第',
      of: '/',
      prev: '较新',
      next: '较旧',
      showing: '共',
      results: '篇'
    }
  };

  function t(locale, key) {
    return (I18N[locale] || I18N.en)[key];
  }

  function byDateDesc(a, b) {
    return (b.date || '').localeCompare(a.date || '');
  }

  function yearOf(p, locale) {
    return (p.date || '').slice(0, 4) || t(locale, 'unknownYear');
  }

  function formatDate(iso, locale) {
    if (!iso) return '';
    var day = iso.slice(0, 10);
    var d = new Date(day + 'T00:00:00Z');
    if (isNaN(d.getTime())) return day;
    try {
      return d.toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
        month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
      });
    } catch (e) {
      return day;
    }
  }

  function catLabel(cat, locale, catMeta) {
    if (catMeta && catMeta[cat]) {
      return locale === 'zh' ? (catMeta[cat].name_zh || catMeta[cat].name || cat) : (catMeta[cat].name || cat);
    }
    return cat;
  }

  function subjectCategories(cats) {
    return (cats || []).filter(function (c) { return c !== 'zh' && c !== 'en'; });
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]);
    });
  }

  function clip(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    return s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
  }

  function tagHtml(text, kind) {
    if (!text) return '';
    var cls = 'hub-tag' + (kind ? ' hub-tag--' + kind : '');
    return '<span class="' + cls + '">' + esc(text) + '</span>';
  }

  function cardHtml(p, locale, catMeta) {
    var cats = subjectCategories(p.categories);
    var primary = cats[0] || '';
    var label = catLabel(primary, locale, catMeta);
    var rawEx = p.excerpt || '';
    var excerpt = /Paper:|论文地址|论文实现/.test(rawEx) ? '' : clip(rawEx, 220);
    var href = String(p.url || '');
    var bits = [];
    if (p.proceedings) bits.push(p.proceedings);
    if (label) bits.push(label);
    var source = bits.join(' · ');
    var when = formatDate(p.date, locale);
    return (
      '<li class="blog-list-item hub-entry" data-cat="' + esc(primary) + '" data-href="' + esc(href) + '">' +
        '<div class="blog-list-meta"><time datetime="' + esc((p.date || '').slice(0, 10)) + '">' + esc(when) + '</time></div>' +
        '<div class="blog-list-content">' +
          '<h2><a href="' + esc(href) + '">' + esc(p.title || 'Untitled') + '</a></h2>' +
          (excerpt ? '<p class="blog-list-description">' + esc(excerpt) + '</p>' : '') +
          (source ? '<span class="blog-list-source">' + esc(source) + '</span>' : '') +
        '</div>' +
      '</li>'
    );
  }

  function parseCatMeta() {
    var el = document.getElementById('notes-cat-meta');
    if (!el) return {};
    try { return JSON.parse(el.textContent); } catch (e) { return {}; }
  }

  async function boot(locale) {
    locale = locale === 'zh' ? 'zh' : 'en';
    var catMeta = parseCatMeta();
    var searchInput = document.getElementById('notes-search');
    var yearLinks = document.getElementById('notes-year-links');
    var statsEl = document.getElementById('notes-stats');
    var resultsEl = document.getElementById('notes-results');
    var listEl = document.getElementById('notes-list');
    var emptyEl = document.getElementById('notes-empty');
    var pagerRow = document.getElementById('notes-pager-row');
    var pagerEl = document.getElementById('notes-pagination');
    var links = document.querySelectorAll('[data-notes-cat-link]');
    var hubEl = document.getElementById('notes-hub');
    var indexUrl = (hubEl && hubEl.getAttribute('data-index')) || '/notes-index.json';
    var searchUrl = (hubEl && hubEl.getAttribute('data-search-index')) || '/search.json';

    if (searchInput) searchInput.placeholder = t(locale, 'searchPlaceholder');
    // #notes-results already contains the server-rendered static list;
    // it stays visible until the light index arrives and render() replaces it.

    var wantLang = locale === 'zh' ? 'zh' : 'en';
    function langFilter(list) {
      return (list || []).filter(function (p) {
        var lang = p.lang || 'en';
        if (lang === 'zh-CN') lang = 'zh';
        return lang === wantLang;
      });
    }

    function buildFuse(list, withContent) {
      if (typeof Fuse === 'undefined') return null;
      var keys = ['title', 'excerpt', 'tags', 'categories', 'proceedings'];
      if (withContent) keys.push('content');
      return new Fuse(list, { keys: keys, threshold: 0.35 });
    }

    var data;
    try {
      var res = await fetch(indexUrl);
      data = langFilter(await res.json());
    } catch (err) {
      // Keep the static server-rendered list; only flag that interactivity failed.
      if (resultsEl) {
        var errEl = document.createElement('p');
        errEl.className = 'notes-hub-empty';
        errEl.textContent = t(locale, 'fail');
        resultsEl.parentNode.insertBefore(errEl, resultsEl);
      }
      return;
    }

    // First paint uses the light metadata index; the full-text index
    // (with post content) is fetched lazily when the user searches.
    var allBtn = hubEl && hubEl.querySelector('[data-notes-cat-link="all"]');
    if (allBtn && !allBtn.querySelector('span')) {
      allBtn.appendChild(document.createTextNode(' '));
      var count = document.createElement('span');
      count.textContent = String(data.length);
      allBtn.appendChild(count);
    }

    var fuse = buildFuse(data, false);
    var fullReady = false;
    var fullPromise = null;
    function ensureFullIndex() {
      if (fullReady) return Promise.resolve();
      if (!fullPromise) {
        fullPromise = fetch(searchUrl)
          .then(function (res) { return res.json(); })
          .then(function (full) {
            fuse = buildFuse(langFilter(full), true);
            fullReady = true;
          })
          .catch(function () { fullPromise = null; });
      }
      return fullPromise;
    }

    var CONFERENCES = {
      'NeurIPS': 1, 'ICML': 1, 'ICLR': 1, 'ICLRw': 1, 'CVPR': 1, 'ACL': 1, 'EMNLP': 1,
      'ICSE': 1, 'KDD': 1, 'AAAI': 1, 'ECCV': 1, 'ICCV': 1, 'ICPC': 1, 'NAACL': 1,
      'IJCAI': 1, 'COLING': 1, 'ICMLw': 1, 'GCPR': 1, 'SIGGRAPH': 1, 'MM': 1, 'WACV': 1,
      'SIGIR': 1, 'OSDI': 1, 'GTC': 1, 'SC': 1, 'MLSys': 1, 'MSR': 1, 'ICSME': 1, 'IJCNLP': 1
    };
    var PREPRINTS = { 'arXiv': 1, 'bioRxiv': 1, 'OpenAI': 1, 'DeepMind': 1 };

    function venueKind(name) {
      name = String(name || '').trim();
      if (!name) return '';
      var low = name.toLowerCase();
      if (low.indexOf('arxiv') !== -1 || low.indexOf('rxiv') !== -1 || PREPRINTS[name]) return 'preprint';
      if (CONFERENCES[name]) return 'conference';
      if (name === 'Stanford') return '';
      return 'journal';
    }

    var activeCat = 'all';
    var activeKind = '';
    var activeYear = '';
    var page = 1;

    function setFilterValue(name, text, isSet) {
      var box = hubEl && hubEl.querySelector('[data-hub-filter="' + name + '"]');
      if (!box) return;
      var val = box.querySelector('[data-filter-summary]');
      if (val) val.textContent = text || '';
      box.classList.toggle('is-set', !!isSet);
    }

    function filteredList() {
      var q = searchInput ? searchInput.value.trim() : '';
      var base = q && fuse ? fuse.search(q).map(function (r) { return r.item; }) : data.slice();

      return base.filter(function (p) {
        var cats = subjectCategories(p.categories);
        if (activeCat && activeCat !== 'all' && cats.indexOf(activeCat) === -1) return false;
        if (activeKind && venueKind(p.proceedings) !== activeKind) return false;
        if (activeYear && yearOf(p, locale) !== activeYear) return false;
        return true;
      }).sort(byDateDesc);
    }

    function yearsFrom(list) {
      var set = new Set();
      list.forEach(function (p) { set.add(yearOf(p, locale)); });
      return Array.from(set).sort(function (a, b) { return b.localeCompare(a); });
    }

    function renderYearJump(years) {
      if (!yearLinks) return;
      var html = '<button type="button"' + (!activeYear ? ' class="is-active"' : '') + ' data-year="">' +
        t(locale, 'allYears') + '</button>';
      html += years.map(function (y) {
        return '<button type="button"' + (activeYear === y ? ' class="is-active"' : '') + ' data-year="' + y + '">' + y + '</button>';
      }).join('');
      yearLinks.innerHTML = html;
      yearLinks.querySelectorAll('[data-year]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeYear = btn.getAttribute('data-year') || '';
          page = 1;
          update();
          if (resultsEl) window.scrollTo({ top: resultsEl.offsetTop - 80, behavior: 'smooth' });
        });
      });
    }

    function renderPager(total, totalPages) {
      if (pagerRow) pagerRow.hidden = !total;
      if (!pagerEl) return;
      if (totalPages <= 1) {
        pagerEl.hidden = true;
        pagerEl.innerHTML = '';
        return;
      }
      pagerEl.hidden = false;
      var buttons = '';
      buttons += '<button type="button" class="notes-page-btn" data-page="prev"' + (page <= 1 ? ' disabled' : '') + '>' + t(locale, 'prev') + '</button>';
      var start = Math.max(1, page - 2);
      var end = Math.min(totalPages, page + 2);
      if (start > 1) {
        buttons += '<button type="button" class="notes-page-btn" data-page="1">1</button>';
        if (start > 2) buttons += '<span class="notes-page-ellipsis">…</span>';
      }
      for (var i = start; i <= end; i++) {
        buttons += '<button type="button" class="notes-page-btn' + (i === page ? ' is-active' : '') + '" data-page="' + i + '">' + i + '</button>';
      }
      if (end < totalPages) {
        if (end < totalPages - 1) buttons += '<span class="notes-page-ellipsis">…</span>';
        buttons += '<button type="button" class="notes-page-btn" data-page="' + totalPages + '">' + totalPages + '</button>';
      }
      buttons += '<button type="button" class="notes-page-btn" data-page="next"' + (page >= totalPages ? ' disabled' : '') + '>' + t(locale, 'next') + '</button>';
      pagerEl.innerHTML = buttons;
      pagerEl.querySelectorAll('[data-page]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.disabled) return;
          var v = btn.getAttribute('data-page');
          if (v === 'prev') page = Math.max(1, page - 1);
          else if (v === 'next') page = Math.min(totalPages, page + 1);
          else page = parseInt(v, 10) || 1;
          update(false);
          window.scrollTo({ top: resultsEl.offsetTop - 80, behavior: 'smooth' });
        });
      });
    }

    function render(items) {
      if (!listEl) return;
      if (!items.length) {
        listEl.innerHTML = '';
        listEl.hidden = true;
        if (emptyEl) {
          emptyEl.hidden = false;
          emptyEl.textContent = t(locale, 'empty');
        }
        if (pagerRow) pagerRow.hidden = true;
        if (pagerEl) { pagerEl.hidden = true; pagerEl.innerHTML = ''; }
        if (statsEl) statsEl.textContent = '';
        return;
      }
      if (emptyEl) emptyEl.hidden = true;
      listEl.hidden = false;

      var totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
      if (page > totalPages) page = totalPages;
      var start = (page - 1) * PAGE_SIZE;
      var pageItems = items.slice(start, start + PAGE_SIZE);
      listEl.innerHTML = pageItems.map(function (p) { return cardHtml(p, locale, catMeta); }).join('');

      if (statsEl) {
        if (locale === 'zh') {
          statsEl.textContent = t(locale, 'showing') + items.length + t(locale, 'results') +
            ' · ' + t(locale, 'page') + page + t(locale, 'of') + totalPages;
        } else {
          statsEl.textContent = t(locale, 'showing') + ' ' + items.length + ' ' + t(locale, 'results') +
            ' · ' + t(locale, 'page') + ' ' + page + ' ' + t(locale, 'of') + ' ' + totalPages;
        }
      }
      renderPager(items.length, totalPages);
    }

    function update(resetPage) {
      if (resetPage !== false) page = 1;

      // Year jump options should reflect filters except the year filter itself
      var withoutYear = filteredListWithoutYear();
      renderYearJump(yearsFrom(withoutYear));
      var items = filteredList();
      render(items);

      var catBtn = hubEl.querySelector('[data-notes-cat-link].is-active');
      setFilterValue('cat', catBtn ? catBtn.textContent : t(locale, 'allCats'), activeCat !== 'all');
      var kindBtns = hubEl.querySelectorAll('[data-notes-kind]');
      kindBtns.forEach(function (btn) {
        btn.classList.toggle('is-active', (btn.getAttribute('data-notes-kind') || '') === activeKind);
      });
      setFilterValue('year', activeYear || t(locale, 'allYears'), !!activeYear);
    }

    function filteredListWithoutYear() {
      var saved = activeYear;
      activeYear = '';
      var list = filteredList();
      activeYear = saved;
      return list;
    }

    function show(cat) {
      activeCat = cat || 'all';
      links.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('data-notes-cat-link') === activeCat);
      });
      update();
    }

    // Buttons instead of <a href="#…"> so theme smoothScroll won't scroll the page.
    links.forEach(function (btn) {
      btn.addEventListener('click', function () {
        show(btn.getAttribute('data-notes-cat-link'));
        history.replaceState(null, '', btn.getAttribute('data-hash') || '#cat-all');
      });
    });

    hubEl.querySelectorAll('[data-notes-kind]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeKind = btn.getAttribute('data-notes-kind') || '';
        page = 1;
        update(false);
      });
    });

    if (searchInput) {
      // Warm up the full-text index as soon as the user heads for the box.
      searchInput.addEventListener('focus', ensureFullIndex);
      searchInput.addEventListener('input', function () {
        update();
        if (!fullReady) ensureFullIndex().then(update);
      });
    }

    var rawHash = location.hash || '#cat-all';
    if (rawHash.indexOf('#year-') === 0) {
      activeYear = rawHash.slice('#year-'.length);
      show('all');
    } else {
      var cat = rawHash.replace('#cat-', '') || 'all';
      show(cat);
    }
  }

  global.NotesHub = { boot: boot, PAGE_SIZE: PAGE_SIZE };
})(typeof window !== 'undefined' ? window : this);
