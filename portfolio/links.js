const pixelZh = location.pathname.startsWith('/zh/')
function pixelPath(key, zh) {
  return (zh ? '/zh/' : '/') + (key === 'index' ? '' : key.replace(/\.zh$/, '') + '/')
}
function pixelLanguage(zh) {
  const url = new URL(location.href)
  url.pathname = (zh ? '/zh/' : '/') + url.pathname.replace(/^\/(?:zh\/)?/, '')
  url.searchParams.delete('lang')
  history.replaceState(history.state, '', url)
  const canonical = document.querySelector('link[rel="canonical"]')
  const data = document.getElementById('sibling-search')
  if (!canonical || !data) return
  const previous = canonical.href
  canonical.href = new URL(url.pathname, previous).href
  const next = JSON.parse(data.textContent)
  const graph = document.querySelector('script[type="application/ld+json"]')
  const schema = graph && JSON.parse(graph.textContent)
  const nodes = schema?.['@graph'] || []
  const crumbs = nodes.find(n => n['@type'] === 'BreadcrumbList')?.itemListElement
  data.textContent = JSON.stringify({
    title: document.title,
    description: document.querySelector('meta[name="description"]').content,
    keywords: document.querySelector('meta[name="keywords"]').content,
    label: crumbs?.at(-1)?.name
  })
  document.title = next.title
  for (const [field, value] of Object.entries({
    description: next.description, keywords: next.keywords,
    'og:title': next.title, 'twitter:title': next.title,
    'og:description': next.description, 'twitter:description': next.description,
    'og:url': canonical.href, 'twitter:url': canonical.href,
    'og:locale': zh ? 'zh_CN' : 'en_US', 'og:locale:alternate': zh ? 'en_US' : 'zh_CN'
  })) {
    document.querySelector(`meta[name="${field}"],meta[property="${field}"]`)?.setAttribute('content', value)
  }
  const page = nodes.find(n => n['@id'] === previous + '#webpage')
  if (!page) return
  Object.assign(page, { name: next.title, description: next.description, keywords: next.keywords,
    inLanguage: zh ? 'zh-CN' : 'en' })
  if (crumbs) {
    crumbs[0].name = zh ? '首页' : 'Home'
    crumbs[0].item = new URL(zh ? '/zh/' : '/', canonical.href).href
    crumbs.at(-1).name = next.label
  }
  // The root profile, author and WebSite share a URL prefix. Only rewrite page IDs.
  for (const node of nodes) {
    if (node === page || node['@type'] === 'BreadcrumbList') {
      node['@id'] = node['@id'].replace(previous, canonical.href)
    }
  }
  page.url = canonical.href
  if (page.breadcrumb) page.breadcrumb['@id'] = canonical.href + '#breadcrumb'
  if (crumbs) crumbs.at(-1).item = canonical.href
  graph.textContent = JSON.stringify(schema)
}
