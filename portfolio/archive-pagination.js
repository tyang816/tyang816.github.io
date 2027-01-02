// Keep every entry in the server-rendered HTML, including links for crawlers.
// Filtering and sorting run before slicing the current page.
class ArchivePager {
  constructor({ rows, before, after = before, onPage }) {
    this.rows = rows
    this.zh = document.documentElement.lang.startsWith('zh')
    const cases = document.body.classList.contains('community17')
    const label = cases
      ? this.text('Community pages', '社区案例分页')
      : this.text('Notes pages', '笔记分页')
    const bar = (where) => {
      // The site-wide mobile menu styles target all <nav> elements.
      const nav = document.createElement('div')
      nav.className = 'archivePager'
      nav.setAttribute('role', 'navigation')
      nav.setAttribute('aria-label', label + ' · ' + where)
      nav.addEventListener('click', event => {
        const link = event.target.closest('a[data-to]')
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey ||
            event.altKey || event.shiftKey || event.defaultPrevented) return
        if (link.hasAttribute('aria-current')) {
          event.preventDefault()
          return
        }
        // Leave modified clicks and unavailable History APIs to native links.
        try { history.pushState(null, '', link.href) } catch { return }
        event.preventDefault()
        onPage()
        this.top.scrollIntoView({ block: 'start', behavior: 'instant' })
        this.top.querySelector('[aria-current]')?.focus({ preventScroll: true })
      })
      return nav
    }
    this.top = bar(this.text('Top', '顶部'))
    this.bottom = bar(this.text('Bottom', '底部'))
    before.before(this.top)
    after.after(this.bottom)
  }

  text(en, zh) {
    return this.zh ? zh : en
  }

  // Keep the two ends visible and the number of controls bounded.
  numbers(page, pages) {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
    if (page <= 4) return [1, 2, 3, 4, 5, null, pages]
    if (page >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages]
    return [1, null, page - 1, page, page + 1, null, pages]
  }

  show(matches, filters = {}, keepPage = true) {
    const size = 10
    const url = new URL(location.href)
    const params = url.searchParams
    const requested = Number(params.get('page'))
    const pages = Math.max(1, Math.ceil(matches.length / size))
    const page = keepPage && Number.isSafeInteger(requested) && requested > 0
      ? Math.min(requested, pages) : 1
    const start = (page - 1) * size
    const visible = new Set(matches.slice(start, start + size))
    for (const row of this.rows) row.hidden = !visible.has(row)

    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    const pageURL = n => {
      const result = new URL(url)
      if (n > 1) result.searchParams.set('page', n)
      else result.searchParams.delete('page')
      return result
    }
    const current = pageURL(page)
    if (current.href !== location.href) {
      try { history.replaceState(history.state, '', current) } catch {}
    }
    // Also support opening the other language in a new tab.
    const language = document.querySelector('#language, .readerBar .language')
    if (language) {
      const target = new URL(language.href)
      target.search = current.search
      language.href = target.href
    }

    this.top.hidden = this.bottom.hidden = pages < 2
    if (pages < 2) {
      this.top.replaceChildren()
      this.bottom.replaceChildren()
      return
    }
    const range = document.createElement('span')
    range.className = 'pageRange'
    range.setAttribute('aria-live', 'polite')
    const last = start + visible.size
    range.textContent = (visible.size === 1 ? last : (start + 1) + '–' + last) + ' / ' + matches.length
    const links = document.createElement('span')
    links.className = 'pageLinks'
    const control = (n, label, description, rel) => {
      const enabled = n > 0 && n <= pages
      const el = document.createElement(enabled ? 'a' : 'span')
      el.setAttribute('aria-label', description)
      if (rel) {
        el.className = 'pageStep ' + rel
        const caption = document.createElement('span')
        caption.textContent = label
        el.append(caption)
      } else {
        el.textContent = label
        if (n === page) el.setAttribute('aria-current', 'page')
      }
      if (enabled) {
        const dest = pageURL(n)
        dest.hash = ''
        el.href = dest.href
        el.dataset.to = n
        if (rel) el.rel = rel
      } else {
        el.setAttribute('aria-disabled', 'true')
      }
      links.append(el)
    }
    control(page - 1, this.text('Prev', '上一页'), this.text('Previous page', '上一页'), 'prev')
    for (const n of this.numbers(page, pages)) {
      if (n === null) {
        const gap = document.createElement('span')
        gap.className = 'pageGap'
        gap.setAttribute('aria-hidden', 'true')
        gap.textContent = '…'
        links.append(gap)
      } else {
        control(n, n, this.text('Page ' + n, '第 ' + n + ' 页'))
      }
    }
    control(page + 1, this.text('Next', '下一页'), this.text('Next page', '下一页'), 'next')
    this.top.replaceChildren(range, links)
    this.bottom.replaceChildren(range.cloneNode(true), links.cloneNode(true))
    this.bottom.firstElementChild.removeAttribute('aria-live')
  }
}

// Topic directories have no filters. Only the note list is paginated,
// leaving related articles below it independent of the page number.
{
  const list = document.querySelector('[data-note-list]')
  if (list) {
    const rows = Array.from(list.children)
    const render = () => pager.show(rows)
    const pager = new ArchivePager({ rows, before: list, onPage: render })
    addEventListener('popstate', render)
    render()
  }
}
