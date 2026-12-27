# SEO 与收录操作指南

站点提供中英文页面、`hreflang`、分享卡片、结构化数据和站点地图。
仓库包含 Google 验证配置。自定义域名的验证状态以对应资源为准。网页是否已收录、Google 选择的规范网址和最近一次抓取时间，以 Search Console 网址检查为准。

## 规范 URL

| 用途 | URL |
|------|-----|
| 英文首页 | `https://tanyang.me/` |
| 中文首页 | `https://tanyang.me/zh/` |
| Blogs（英） | `https://tanyang.me/blogs/` |
| 博客（中） | `https://tanyang.me/zh/blogs/` |
| 中医大模型目录 | `https://tcmlm.cn/` |
| 全站 sitemap | `https://tanyang.me/sitemap.xml` |
| 英文全站目录 | `https://tanyang.me/sitemap/` |
| 中文全站目录 | `https://tanyang.me/zh/sitemap/` |
| 栏目、博客与榜单子地图 | `https://tanyang.me/sitemap_i18n.xml` |
| 论文笔记子地图 | `https://tanyang.me/sitemap_notes.xml` |
| robots | `https://tanyang.me/robots.txt` |
| llms.txt（给 Gemini / ChatGPT / Perplexity） | `https://tanyang.me/llms.txt` |

旧路径已用 `redirect_from` 承接：`/projects/`、`/pub/`、`/project/`、`/blog/` → `/blogs/`。本站不再托管中医目录页，目录在 tcmlm.cn。

重点申请索引：`/`、`/zh/`、`/blogs/`、`/zh/blogs/`、`/blogs/venusx/`、`/blogs/venusrem/`、`/blogs/prosst/`、`/blogs/protssn/`、`/blogs/venusfactory2/`、`/notes/`、`/zh/notes/`、`/timeline/`、`/zh/timeline/`。旧的 `/projects/<slug>/` 会跳到 `/blogs/<slug>/`。

---

## 0. 上线前（仓库侧，优先）

### 新增或修订文章

1. 在 `_data/blog_seo.yml` 用项目 slug 维护中英文标题、摘要、关键词数组和原论文配图路径，正文 H1 保留论文名。搜索标题优先写明项目名，并描述页面所提供的比较或数据。
2. 用真实上线日期填写 `published`，正文或结构化数据有实质变化时更新 `modified`。两种语言日期不同时填写 `published_zh` 或 `modified_zh`。论文日期填入单独的 `paper_date`，无法核实可留空。
3. 中英文页面互填 `alt_url`。博客页使用 `section: overview`。独立榜单使用 `section: leaderboard`。历史跳转页标记 `sitemap: false`。首页和其他非博客页可用 `last_modified_at` 记录实质修订。
4. 修改 Harness 或 VenusX 的数据、默认筛选和排行榜脚本后，运行 `node scripts/prerender-boards.cjs` 更新正文中的静态表格。脚本依赖 Playwright 和 Chromium，可用 `CHROME_PATH` 指定浏览器路径。

5. 每篇笔记在 `_data/note_seo.yml` 里以原始 permalink 为键，写入对应语言的 `title`、`description` 和以英文逗号分隔的 `keywords`。标题不需要附作者名。新增栏目时将可点击的入口加入 `_includes/site-index.html`。
6. 日期只在页面实质更新时调整。全站地图和两份子地图使用同一组模板。旧网址、404、验证文件、重定向地址和临时筛选参数都不进地图。

### 本地检查

```bash
JEKYLL_ENV=production bundle exec jekyll build
python3 scripts/check-seo.py _site
node scripts/prerender-boards.cjs --check
```

Python 检查依赖 lxml。`sitemap.xml` 直接包含所有规范网址。两份子地图用于分组排查。检查脚本比对地图和实际 HTML，核对语言互链、结构化数据、标题、摘要、关键词和 robots，并从双语首页各走一次静态链接，定位孤页和深度超过三次点击的页面。

`Verify live site SEO` 由 main 分支推送触发。它会等到线上首页的脚本版本与本次提交一致，再开始逐页抓取。也可以在 Actions 手动触发，直接检查当前线上版本。它只有读取权限，不会修改站点。手动复查时，在空目录下载公开 HTML，再运行相同的检查。该模式跳过本地静态资源检查，完整资源校验仍应在构建目录运行。

```bash
python3 scripts/crawl-site.py /tmp/tanyang-live
python3 scripts/check-seo.py --source . --html-only /tmp/tanyang-live
```

## 1. Google Search Console

1. 在 [Google Search Console](https://search.google.com/search-console) 查看 `tanyang.me` 域名资源或 `https://tanyang.me/` 网址前缀资源的所有权状态。旧 GitHub Pages 域名的验证状态不能代替此项。
2. 提交 `https://tanyang.me/sitemap.xml` 就可以覆盖全部公开页面。需要分组查看时可以继续使用现有子地图。
3. 抽查新发布的博客和笔记的两个语言版本，核对 Google 选定的规范网址、最后抓取时间以及是否已编入索引。抓取可达性和实际收录情况要分别记录。

## 2. Bing Webmaster Tools

1. 打开 [Bing Webmaster](https://www.bing.com/webmasters)
2. 可从 Google 导入，或独立验证（`msvalidate.01`）
3. 若尚未验证，填入 `_config.yml`：

```yaml
bing_site_verification: "粘贴这里"
```

4. 提交主地图 `https://tanyang.me/sitemap.xml`，查看重点 URL 的收录状态

---

## 3. 百度搜索资源平台（可选，可跳过）

GitHub Pages 在国内访问与百度抓取均不稳定，**可跳过**。若仍要尝试，见历史步骤：添加站点 → HTML 验证 → 提交 sitemap，并以外链指向 `/zh/`、`/zh/blogs/` 与 https://tcmlm.cn/ 。

---

## 4. 站外曝光清单（比再改 meta 更重要）

站内技术 SEO 解决「可被收录」；站外链接解决「搜得到 / 点得进来」。

### 4.1 GitHub README 回链（最高优先）

在每个一作仓库 README 顶部徽章区增加 Project page：

```markdown
[![Project](https://img.shields.io/badge/Project-tanyang.me-blue)](https://tanyang.me/blogs/venusx/)
```

| 仓库 | 链接 |
|------|------|
| SpiriteinTech/BaGround | `https://tanyang.me/blogs/baground/` |
| ai4protein/VenusX | `https://tanyang.me/blogs/venusx/` |
| ai4protein/VenusREM | `https://tanyang.me/blogs/venusrem/` |
| ai4protein/ProSST | `https://tanyang.me/blogs/prosst/` |
| ai4protein/ProtSSN | `https://tanyang.me/blogs/protssn/` |
| ai4protein/VenusFactory2 | `https://tanyang.me/blogs/venusfactory2/` |
| ai4protein/VenusRAR | `https://tanyang.me/blogs/venusrar/` |
| tyang816/Awesome-TCM-LLM | `https://tcmlm.cn/` |
| tyang816/MedChatZH | `https://tanyang.me/blogs/medchatzh/` |
| tyang816/SES-Adapter | `https://tanyang.me/blogs/ses-adapter/` |

论文/会议页若可改链接，优先链项目页而非仅 PDF。

### 4.2 Hugging Face Model / Dataset Card

```markdown
- Project page: https://tanyang.me/blogs/<slug>/
```

### 4.3 Google Scholar

个人资料 →「主页」可填：`https://tanyang.me/` 或 `https://tanyang.me/blogs/`。

### 4.4 中文渠道

Awesome-TCM-LLM README、知乎/博客统一指向 https://tcmlm.cn/ 与 `/zh/blogs/`。本站不再生成中医目录页。

---

## 5. 如何跟踪效果

每次发布后先核对生产站的 HTTP 响应和主地图，再按 `/blogs/`、`/zh/blogs/`、`/notes/`、`/zh/notes/`、`/community/` 分组查看搜索展示和点击。项目名、作者名和任务关键词可以分开跟踪。不要从网站内容推断搜索引擎的实际排名，也不要用 `site:` 查询估算收录总量。

[Google 的站点地图指南](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) 说明了提交站点地图与收录的关系。[摘要指南](https://developers.google.com/search/docs/appearance/snippet) 介绍了页面描述的使用方式。[Google 可识别的元标记](https://developers.google.com/search/docs/crawling-indexing/special-tags) 说明了关键词元标记的作用范围。

## 6. 站长平台配置

| 平台 | `_config.yml` 字段 | 备注 |
|------|-------------------|------|
| Google | `google_site_verification` | 另有 HTML 验证文件，请保留 |
| Bing | `bing_site_verification` | 可按需填写 |
| 百度 | `baidu_site_verification` | 可按需填写 |
