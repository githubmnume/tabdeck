# Tab Deck

> 🗂️ 一个 Chrome 新标签页扩展：把当前打开的标签页按域名分组成仪表盘，让你随时看清、批量收掉失控的标签。

**Tab Deck** 是 [zarazhangrui/tab-out](https://github.com/zarazhangrui/tab-out) 的二次开发版本，基于原项目 **Tab Out** 增强而来。感谢原作者 [@zarazhangrui](https://x.com/zarazhangrui) 的出色工作 —— 分组卡片、关闭特效、稍后处理等核心设计均来自原版，本项目在其基础上做了功能扩展与界面调整。

**原则不变**：无服务器、无账号、100% 本地运行（仅 favicon 与字体走公开 CDN），数据永远不离开你的浏览器。

---

## ✨ 相比原版的新增 / 改动

| 功能 | 说明 |
|------|------|
| 🔍 **标签搜索** | 按标题 / URL 实时过滤打开的标签，`Esc` 一键清空 |
| 🕘 **Recently closed** | 最近关闭的标签与整窗恢复：单条恢复、"Restore last"（≈ `Ctrl+Shift+T`）、一键恢复今天关闭的全部；失效会话自动清理 |
| 📊 **Activity 活跃度** | 今日打开 / 关闭标签数、当前打开数、近 7 天迷你柱状图、今日打开最多的域名 Top 3（由 service worker 统计，存 `chrome.storage.local`，保留 30 天） |
| 📌 **固定标签保护** | 按域名批量关闭、Close all、去重一律跳过 pinned 标签，不会误关 |
| 🧹 **聚焦标签管理** | 移除快捷导航区，让新标签页专注于"管住打开的标签" |

继承自原版：域名分组、主页（Gmail / X / GitHub 等）单独归组、重复标签检测、稍后处理清单（含归档与搜索）、关闭音效 + 彩纸动画。

---

## 📸 截图

| 仪表盘 | 标签搜索 |
|--------|----------|
| ![Tab Deck dashboard](docs/screenshots/dashboard.png) | ![Tab search](docs/screenshots/search.png) |

| 最近关闭 | 活跃度 |
|----------|--------|
| ![Recently closed](docs/screenshots/recently-closed.png) | ![Activity](docs/screenshots/activity.png) |

---

## 📦 安装

**1. 克隆仓库**

```bash
git clone https://github.com/githubmnume/tabdeck.git
cd tabdeck
```

**2. 加载扩展**

1. 打开 Chrome，进入 `chrome://extensions`
2. 开启右上角 **开发者模式**
3. 点击 **加载已解压的扩展程序**，选择仓库中的 `extension/` 文件夹

**3. 打开一个新标签页**

你会看到 Tab Deck。

---

## 🎯 怎么用

```
你打开一个新标签页
  -> 所有打开的标签按域名分组成卡片，主页类站点单独归组
  -> 搜索框按标题 / URL 实时过滤
  -> 点击任意标签跳转；点 × 单独关闭；点 "Close all N tabs" 收掉整组
  -> 重复标签会被标记，一键保留一份
  -> 关之前可以把标签收进 "Saved for later" 稍后处理
  -> 关错了？右栏 Recently closed 里一条或整窗恢复
  -> Activity 面板告诉你今天开关了多少标签、最常打开哪些站点
```

一切运行在扩展内部：无服务器、无 API 调用、无数据上传。Saved for later 与 Activity 统计存储在 `chrome.storage.local`。

---

## 🛠 技术栈

| 项目 | 技术 |
|------|------|
| 扩展 | Chrome Manifest V3 |
| 存储 | `chrome.storage.local` |
| 音效 | Web Audio API（合成，无音频文件） |
| 动画 | CSS 过渡 + JS 彩纸粒子 |

---

## 🙏 致谢

- 原项目 [tab-out](https://github.com/zarazhangrui/tab-out) 与作者 [Zara](https://x.com/zarazhangrui) —— 本仓库的全部核心交互均基于原版二次开发
- 也参考了社区二创版本 [EvanTop/TabOut](https://github.com/EvanTop/TabOut) 的思路

欢迎 Issue / PR。

---

## 📄 License

[MIT](LICENSE) © 2026 Zara Zhang（原版）与 Tab Deck 贡献者（二次开发部分）。
