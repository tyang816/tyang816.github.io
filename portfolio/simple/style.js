// Choose the layout before the first paint. Existing page scripts own the language,
// chart parameters and theme. The default layout keeps the published URLs clean.
(() => {
  const root = document.documentElement
  const styles = Array.from(document.querySelectorAll('link[data-simple]'))
  const chinese = () => root.lang.startsWith('zh')
  const dark = () => root.classList.contains('dark') || root.classList.contains('night')

  function label() {
    const button = document.getElementById('layoutSwitch')
    if (!button) return
    const showPixel = root.dataset.layout === 'minimal'
    const text = chinese() ? (showPixel ? '像素风' : '简约风') : (showPixel ? 'Pixel Style' : 'Minimal Style')
    button.textContent = text
    button.title = (chinese() ? '切换到' : 'Switch to ') + text
    button.setAttribute('aria-label', button.title)
    button.hidden = false
  }

  function apply(pixel) {
    root.dataset.layout = pixel ? 'pixel' : 'minimal'
    for (const link of styles) link.media = pixel ? 'not all' : 'all'
    label()
  }

  const applyFromURL = () => apply(new URLSearchParams(location.search).get('style') === 'pixel')
  applyFromURL()

  function preferences(url) {
    const params = url.searchParams
    if (root.dataset.layout === 'pixel') params.set('style', 'pixel')
    else params.delete('style')
    if (dark()) params.set('theme', 'dark')
    else params.delete('theme')
    return url
  }

  function save() {
    const url = preferences(new URL(location.href))
    if (url.href !== location.href) history.replaceState(history.state, '', url)
  }

  function toggle() {
    // Keep the same text in view when the typeface or spacing changes.
    const header = document.querySelector('header')
    const y = () => header.getBoundingClientRect().bottom
    const top = y()
    const current = document.elementFromPoint(innerWidth / 2, top + 36)
    const anchor = current?.closest('p, li, figure, h1, h2, h3, .paper-box, .labCard, section')
    const offset = anchor && scrollY > 100 ? anchor.getBoundingClientRect().top - top : null
    apply(root.dataset.layout !== 'pixel')
    save()
    window.dispatchEvent(new Event('resize'))
    if (offset !== null) requestAnimationFrame(() => {
      scrollBy({ top: anchor.getBoundingClientRect().top - y() - offset, behavior: 'instant' })
    })
  }

  function carry(event) {
    const link = event.target.closest('a[href]')
    const href = link?.getAttribute('href')
    if (!href || href.startsWith('#') || link.hasAttribute('download')) return
    const url = new URL(href, location.href)
    if (url.origin !== location.origin || !url.pathname.endsWith('/')) return
    const target = preferences(url).href
    if (target !== link.href) link.href = target
  }

  // Preserve preferences for keyboard, middle-click and context-menu navigation.
  for (const event of ['pointerdown', 'contextmenu', 'click', 'auxclick', 'focusin']) {
    document.addEventListener(event, carry, true)
  }
  document.addEventListener('click', event => {
    if (event.target.closest('#layoutSwitch')) toggle()
    if (event.target.closest('#theme, #night12, #language')) {
      label()
      save()
    }
  })

  document.addEventListener('DOMContentLoaded', () => {
    label()
    // Register after the archives, which replace the header on history navigation.
    if (document.querySelector('.archivePager')) addEventListener('popstate', applyFromURL)
    if (document.querySelector('.readerBar .jump12 nav:empty')) {
      document.querySelector('.readerBar .jump12').hidden = true
    }
    if (document.querySelector('#home.hero')) {
      const cover = () => root.classList.toggle('pastIntro',
        document.getElementById('home').getBoundingClientRect().bottom <= innerHeight - 38 && scrollY > 12)
      cover()
      addEventListener('scroll', cover, { passive: true })
      addEventListener('resize', cover)
    }
  })
})()
