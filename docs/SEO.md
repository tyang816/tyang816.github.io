# SEO 与收录操作指南

站点提供中英文页面、`hreflang`、分享卡片、结构化数据和站点地图。
站点已配置 Google 验证。网页是否已收录、Google 选择的规范网址和最近一次抓取时间，以 Search Console 网址检查为准。

## 规范 URL

| 用途 | URL |
|------|-----|
| 英文首页 | `https://tyang816.github.io/` |
| 中文首页 | `https://tyang816.github.io/zh/` |
| Blogs（英） | `https://tyang816.github.io/blogs/` |
| 博客（中） | `https://tyang816.github.io/zh/blogs/` |
| 中医大模型目录 | `https://tcmlm.cn/` |
| 全站 sitemap | `https://tyang816.github.io/sitemap.xml` |
| 双语 sitemap | `https://tyang816.github.io/sitemap_i18n.xml` |
| 论文笔记 sitemap | `https://tyang816.github.io/sitemap_notes.xml` |
| robots | `https://tyang816.github.io/robots.txt` |
| llms.txt（给 Gemini / ChatGPT / Perplexity） | `https://tyang816.github.io/llms.txt` |

旧路径已用 `redirect_from` 承接：`/projects/`、`/pub/`、`/project/`、`/blog/` → `/blogs/`。本站不再托管中医目录页，目录在 tcmlm.cn。

重点申请索引：`/`、`/zh/`、`/blogs/`、`/zh/blogs/`、`/blogs/venusx/`、`/blogs/venusrem/`、`/blogs/prosst/`、`/blogs/protssn/`、`/blogs/venusfactory2/`、`/notes/`、`/zh/notes/`、`/timeline/`、`/zh/timeline/`。旧的 `/projects/<slug>/` 会跳到 `/blogs/<slug>/`。

---

## 0. 上线前（仓库侧，优先）

### 新增或修订文章

1. 在 `_data/blog_seo.yml` 用项目 slug 维护中英文搜索标题和摘要，正文 H1 保留论文名。搜索标题优先写明项目名，并描述页面所提供的比较或数据。
2. 用真实上线日期填写 `published`，正文或结构化数据有实质变化时更新 `modified`。两种语言日期不同时填写 `published_zh` 或 `modified_zh`。论文日期填入单独的 `paper_date`，无法核实可留空。
3. 中英文页面互填 `alt_url`。博客页使用 `section: overview`。独立榜单使用 `section: leaderboard`。历史跳转页标记 `sitemap: false`。首页和其他非博客页可用 `last_modified_at` 记录实质修订。
4. 修改 Harness 或 VenusX 的数据、默认筛选和排行榜脚本后，运行 `node scripts/prerender-boards.cjs` 更新正文中的静态表格。脚本依赖 Playwright 和 Chromium，可用 `CHROME_PATH` 指定浏览器路径。

### 本地检查

```bash
JEKYLL_ENV=production bundle exec jekyll build
python3 scripts/check-seo.py _site
node scripts/prerender-boards.cjs --check
```

Python 检查依赖 lxml。主地图列出站点入口、博客和独立榜单。双语地图从已发布页面生成，笔记地图从各语言的实际文章生成。没有可靠更新时间的条目省略 `lastmod`。笔记摘要模板用 `empty` 判断去除空白后的字符串。

部署后自检：

```bash
for u in / /zh/ /blogs/ /zh/blogs/ /blogs/venusx/ /notes/ /zh/notes/ /timeline/ /zh/timeline/; do
  code=$(curl -sL -o /dev/null -w '%{http_code}' "https://tyang816.github.io${u}")
  echo "$code $u"
done
curl -sL https://tyang816.github.io/sitemap_i18n.xml | rg 'blogs/venusx|zh/blogs' | head
curl -sL https://tyang816.github.io/blogs/venusx/ | rg 'og:image|SoftwareSourceCode|canonical|hreflang|<title>' | head
```

期望：关键 URL 均为 `200`；`sitemap_i18n` 含 blogs；项目页有 OG 图与 JSON-LD。中医目录不在本站，见 https://tcmlm.cn/ 。`sitemap_tcm.xml` 已不存在。

---

## 1. Google Search Console（验证已完成 → 收尾）

1. 打开 [Google Search Console](https://search.google.com/search-console)，确认属性 `https://tyang816.github.io`
2. **站点地图**：提交 / 重新提交：
   - `sitemap.xml`
   - `sitemap_i18n.xml`（优先看这个）
   - `sitemap_notes.xml`（论文笔记）
3. **请求编入索引**：对「重点申请索引」中的 URL 逐条「网址检查 → 请求编入索引」
4. 数日后在「页面」查看是否已收录；关注是否仍抓到旧 `/tcm/`、`/tcm-en/`（应 301/redirect 到新地址）

---

## 2. Bing Webmaster Tools

1. 打开 [Bing Webmaster](https://www.bing.com/webmasters)
2. 可从 Google 导入，或独立验证（`msvalidate.01`）
3. 若尚未验证，填入 `_config.yml`：

```yaml
bing_site_verification: "粘贴这里"
```

4. 提交上述三份 sitemap，并对重点 URL 提交收录

---

## 3. 百度搜索资源平台（可选，可跳过）

GitHub Pages 在国内访问与百度抓取均不稳定，**可跳过**。若仍要尝试，见历史步骤：添加站点 → HTML 验证 → 提交 sitemap，并以外链指向 `/zh/`、`/zh/blogs/` 与 https://tcmlm.cn/ 。

---

## 4. 站外曝光清单（比再改 meta 更重要）

站内技术 SEO 解决「可被收录」；站外链接解决「搜得到 / 点得进来」。

### 4.1 GitHub README 回链（最高优先）

在每个一作仓库 README 顶部徽章区增加 Project page：

```markdown
[![Project](https://img.shields.io/badge/Project-tyang816.github.io-blue)](https://tyang816.github.io/blogs/venusx/)
```

| 仓库 | 链接 |
|------|------|
| SpiriteinTech/BaGround | `https://tyang816.github.io/blogs/baground/` |
| ai4protein/VenusX | `https://tyang816.github.io/blogs/venusx/` |
| ai4protein/VenusREM | `https://tyang816.github.io/blogs/venusrem/` |
| ai4protein/ProSST | `https://tyang816.github.io/blogs/prosst/` |
| ai4protein/ProtSSN | `https://tyang816.github.io/blogs/protssn/` |
| ai4protein/VenusFactory2 | `https://tyang816.github.io/blogs/venusfactory2/` |
| ai4protein/VenusRAR | `https://tyang816.github.io/blogs/venusrar/` |
| tyang816/Awesome-TCM-LLM | `https://tcmlm.cn/` |
| tyang816/MedChatZH | `https://tyang816.github.io/blogs/medchatzh/` |
| tyang816/SES-Adapter | `https://tyang816.github.io/blogs/ses-adapter/` |

论文/会议页若可改链接，优先链项目页而非仅 PDF。

### 4.2 Hugging Face Model / Dataset Card

```markdown
- Project page: https://tyang816.github.io/blogs/<slug>/
```

### 4.3 Google Scholar

个人资料 →「主页」可填：`https://tyang816.github.io/` 或 `https://tyang816.github.io/blogs/`。

### 4.4 中文渠道

Awesome-TCM-LLM README、知乎/博客统一指向 https://tcmlm.cn/ 与 `/zh/blogs/`。本站不再生成中医目录页。

---

## 5. 排名预期（诚实）

| 查询类型 | 预期 |
|----------|------|
| 品牌词（Yang Tan / 谭扬 + SJTU） | 有机会进前排 |
| 项目名（VenusX） | 默认输给 GitHub / OpenReview / arXiv，除非 README/HF 强回链 |
| 通用词（protein language model） | 个人站几乎不竞争 |
| 品牌词（Awesome-TCM-LLM / 谭扬 中医大模型） | 应能进前排，优先打这个 |
| 中长尾（中医大模型 开源 / 数据集 / 综述 / 有哪些） | 专题页 + GitHub 回链后有机会 |
| 头词（中医大模型） | 会输给论文、医院新闻、高校站；不要用这个当唯一 KPI |

不要用「通用学术关键词首页」衡量本站；用「项目页被索引 + 品牌/项目名可发现」衡量。

---

## 8. 「中医大模型」排名与 Gemini 为什么不提你

站内 title / H1 / FAQ 已经对准「中医大模型」。搜这个头词仍排不进、Gemini 也不引用，通常不是再改 meta 能解决的。

### 为什么排不进去

1. **域名权重**：`tyang816.github.io` 是个人 Pages，竞争不过 arXiv、高校新闻、GitHub.com 上的模型仓库。
2. **检索意图**：用户搜「中医大模型」时，Google 更常给**具体模型/论文/新闻**（仲景、天医、大数中医、TCMLLM），而不是 awesome 列表。仓库 About 若写成「开源中文医疗大模型」而不是「中医大模型」，更对不齐头词。
3. **外链太少**：约 70 star、创建于 2025-10，缺少论文引用和第三方转载。
4. **Gemini**：先看 Google 检索，再看训练语料里的论文/百科。你不在 SERP 前排、又很少被论文引用，就不会被点名。

### 仓库侧（比再改本站更重要）

在 [Awesome-TCM-LLM](https://github.com/tyang816/Awesome-TCM-LLM) 上立刻改：

- **About / Description** 写成：`中医大模型（TCM LLM）开源资源：模型、论文、数据集与评测`
- **README 主标题** 含「中医大模型」，不要只写「开源中文医疗大模型」
- **门户链接** 用 `https://tcmlm.cn/`（不要旧的 `/tcm/` 或 `/projects/tcm/`）
- 顶部徽章链到 tcmlm.cn
- 加 `CITATION.cff`，方便论文引用

### 上线后在 GSC 做的

1. 提交 `sitemap_i18n.xml` 和 `sitemap_notes.xml`。不要再提交 `sitemap_tcm.xml`，该地址已 404
2. 对 `/zh/`、`/zh/blogs/`、`/blogs/medchatzh/` 请求编入索引。中医目录的收录看 https://tcmlm.cn/
3. 用「[中医大模型 site:tyang816.github.io](https://www.google.com/search?q=%E4%B8%AD%E5%8C%BB%E5%A4%A7%E6%A8%A1%E5%9E%8B+site%3Atyang816.github.io)」确认已收录

### 让 Gemini / ChatGPT 愿意点名

- 写一篇可引用的短文（知乎 / 微信 / 实验室主页），标题带「中医大模型」，正文链到门户和 GitHub
- 自己或合作者的综述/评测论文 **Related Work** 引用 Awesome-TCM-LLM
- Hugging Face 模型卡、Papers with Code、相关 awesome 列表加回链
- 名称始终用 **Awesome-TCM-LLM** + **中医大模型**，不要每次换说法
- Wikidata 可建 item（label: Awesome-TCM-LLM，描述: 中医大模型资源列表）

本站已提供 `https://tyang816.github.io/llms.txt`，方便回答引擎发现目录入口。

---

## 6. Token 状态

| 平台 | `_config.yml` 字段 | 状态 |
|------|-------------------|------|
| Google | `google_site_verification` | ✅ 已配置并验证 |
| Bing | `bing_site_verification` | 待填（可选） |
| 百度 | `baidu_site_verification` | 可跳过 |

---

## 7. 时间预期

| 引擎 | 典型可见时间 |
|------|----------------|
| Google | 部署并提交后数天～数周 |
| Bing | 数天～数周 |
| 百度 | 更慢；依赖中文页与外链 |
