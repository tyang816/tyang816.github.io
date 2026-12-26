const pixelZh = location.pathname.startsWith('/zh/')
function pixelPath(key, zh) {
  return (zh ? '/zh/' : '/') + (key === 'index' ? '' : key.replace(/\.zh$/, '') + '/')
}
function pixelLanguage(zh) {
  const url = new URL(location.href)
  url.pathname = (zh ? '/zh/' : '/') + url.pathname.replace(/^\/(?:zh\/)?/, '')
  url.searchParams.delete('lang')
  history.replaceState(history.state, '', url)
}
