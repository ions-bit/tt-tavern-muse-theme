# Muse Theme for TT Tavern

仿 Muse 的 TT 酒馆 / TauriTavern 界面美化扩展（原生扩展，不是通用 CSS 文件）。

- 暖白底、干净无底色的 AI 消息、浅灰圆角用户气泡
- 圆形头像、黑色圆形发送钮、柔和阴影
- Muse 式轻快动画：新消息淡入上浮、头像弹出、面板滑入、按钮缩放、打字三点跳动
- 浅色 / 深色 / 跟随系统，可在扩展设置里切换；动画可关；气泡圆角可调

> 注意：之前在 `workspace/your_files/` 里的 `tt-tavern-muse-theme.json` / `tt-tavern-muse-theme.css` 是通用主题文件，在 iOS TT 酒馆上不生效，已被本扩展取代。请用下面这个扩展方式安装。

## 安装（TT 酒馆 iOS）

1. 打开 TT 酒馆 → **扩展程序**（Extensions）→ **安装扩展**（Install extension）
2. 粘贴仓库地址：
   ```
   https://github.com/ions-bit/tt-tavern-muse-theme
   ```
   点安装，等它拉取完成。
3. 在扩展列表里找到 **Muse Theme for TT Tavern**，打开开关启用。
4. 刷新 / 重进聊天，界面即变为 Muse 风格。

## 设置

扩展启用后，在 **设置 → 扩展设置**（Extensions settings）里找到 **Muse Theme**：

- **主题**：跟随系统 / 浅色 / 深色
- **UI 动画**：开 / 关
- **气泡圆角**：8–28px 滑动调节

也可以在聊天里用斜杠命令（如果当前版本支持）：

```
/muse-theme light
/muse-theme dark
/muse-theme auto
/muse-theme on
/muse-theme off
```

## 文件结构

| 文件 | 作用 |
|---|---|
| `manifest.json` | 扩展元数据：名称、版本、入口 `index.js`、样式 `style.css` |
| `index.js` | 扩展入口：读/存设置、应用主题、注入设置面板、注册 `/muse-theme` 命令 |
| `style.css` | 全部视觉样式与动画（浅色/深色变量、气泡、头像、输入框、按钮、打字指示器） |
| `README.md` | 本文件 |

## 兼容性

- 目标：TauriTavern / TT 酒馆（基于 SillyTavern 1.18+ 前端）
- 也兼容上游 SillyTavern 的扩展加载方式。
- `index.js` 对 SillyTavern API 做了防御处理：`getContext`、`extension_settings`、`registerSlashCommand` 全部是动态导入 + try/catch，API 不存在时扩展仍以 DOM 模式工作（样式由 `manifest.json` 的 `css` 字段加载，设置存 `localStorage`），不会导致酒馆加载失败。
- 无网络请求，不收集、不上传任何数据。

## 常见问题

**装了没效果？**
- 确认扩展开关已打开，并刷新 / 重启 TT 酒馆再看。
- 确认是从本仓库地址安装的，不是之前那个通用 `.json` 主题文件。

**想改颜色？**
- 改 `style.css` 顶部的 `:root` / `:root[data-muse-theme="dark"]` 变量即可，改完在扩展里点更新。

**深色模式怎么开？**
- 扩展设置里选“深色”，或选“跟随系统”后把手机切到深色模式。

## 版本

- v1.0.0：首版，Muse 浅色/深色主题 + 动画 + 设置面板。

## License

MIT — 见仓库 `LICENSE`。
