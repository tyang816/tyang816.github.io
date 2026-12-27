const pixelZh = location.pathname.startsWith('/zh/')
function pixelPath(key, zh) {
  return (zh ? '/zh/' : '/') + (key === 'index' ? '' : key.replace(/\.zh$/, '') + '/')
}
function pixelLanguage(zh) {
  const url = new URL(location.href)
  url.pathname = (zh ? '/zh/' : '/') + url.pathname.replace(/^\/(?:zh\/)?/, '')
  url.searchParams.delete('lang')
  history.replaceState(history.state, '', url)
  // The bilingual archives swap their templates without loading another document.
  const canonical = document.querySelector('link[rel="canonical"]')
  if (canonical) {
    canonical.href = new URL(url.pathname, canonical.href).href
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical.href)
  }
}
