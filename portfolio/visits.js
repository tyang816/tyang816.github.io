// The official client writes to permanent, hidden spans. Language switches
// rebuild only #site and must not submit a second page view.
(() => {
  const source = document.getElementById('visit-source')
  if (!source || !['tanyang.me', 'www.tanyang.me'].includes(location.hostname)) return

  function render() {
    for (const key of ['pv', 'uv']) {
      const output = document.querySelector('[data-visits="' + key + '"]')
      if (!output) continue
      const current = Number(document.getElementById('vercount_value_site_' + key).textContent)
      const previous = Number(source.dataset[key])
      // Never present a blocked or failed request as zero visits.
      const hasLive = Number.isSafeInteger(current) && current > 0
      const total = previous + (hasLive ? current : 0)
      output.textContent = total.toLocaleString('en-US') + (hasLive ? '' : '+')
    }
  }

  if (document.querySelector('[data-visits]')) {
    const observer = new MutationObserver(render)
    observer.observe(source, {childList: true, subtree: true})
    const site = document.getElementById('site')
    if (site) observer.observe(site, {childList: true})
    render()
  }
  const tracker = document.createElement('script')
  tracker.src = 'https://events.vercount.one/js'
  tracker.async = true
  document.head.appendChild(tracker)
})()
