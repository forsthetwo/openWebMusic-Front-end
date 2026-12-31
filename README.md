# OpenWebMusic

一个基于 **Svelte 5 + Vite** 构建的 Web 音乐播放器前端（单页应用）。项目提供音乐库浏览（专辑/歌单/全部）、全局搜索、基于"喜欢的标签"的个性化推荐、播放控制、歌词同步显示、播放列表、播放历史（IndexedDB 持久化）、个人中心（上传/标签管理）以及可自定义的界面背景、透明度和快捷键等设置。

本仓库只包含前端代码；调用的后端服务需要自行提供（开发模式下由 Vite 代理 `/api`）。

## 技术栈

- **Svelte 5**（使用 runes 风格的 `$state` / `$derived` / `$effect` / `$props`）
- **Vite 6** + `@sveltejs/vite-plugin-svelte`
- **路由**：`@mateothegreat/svelte5-router`
- **HTTP 请求**：axios（`src/utils/request.js` 中的实例封装，含请求/响应拦截器）
- **存储**：`idb-keyval`（IndexedDB 持久化播放历史、设置、快捷键等）
- **元数据/歌词解析**：`music-metadata`（解析音频文件内嵌的 ID3/SYLT/LRC 歌词）

## 功能特性

### 音乐库
- 专辑 / 歌单 / 全部 三种视图，支持网格 / 列表两种视图样式（自动保存在 IndexedDB）。
- 通过 `/musicLibrary/album`、`/musicLibrary/playlist`、`/musicLibrary/all` 子路由切换。

### 搜索
- 顶栏搜索框带防抖（约 300ms），输入后跳转 `/search` 并展示搜索结果。

### 发现
- 根据"喜欢的标签"推荐音乐；未设置喜欢标签时会提示去个人中心添加。

### 播放
- 播放 / 暂停、上一首（依据播放历史）、下一首（移除当前歌曲）、音量调节、进度条点击跳转。
- 结束后自动切到下一首，当前歌曲会从播放列表中移除。
- 支持歌词视图和播放列表视图的切换（快捷键 `L`）。

### 歌词
- 支持 LRC 格式（`[mm:ss.xx]` 行标签）和逐字歌词（`<mm:ss.xx>`）解析。
- 支持从后端接口获取歌词（`GET /api/music/lyrics/:id`），以及从音频文件内嵌歌词（ID3 `USLT`/`LYRICS`/`LRC`/`SYLT`、`WAV` 内嵌 id3 块）提取。
- 歌词随播放时间高亮当前句，支持多行同时间戳的双语高亮对齐。

### 播放历史
- 播放过的歌曲会记录到 IndexedDB，最多保留 100 条，最新的在前；历史页可查看和清空。

### 个人中心
- **上传**：上传单个歌曲、上传歌曲文件夹，以及为缺少歌词的音乐上传 `.lrc` / `.txt` 歌词文件。
- **歌曲标签**：查看/编辑歌曲的标签（逗号分隔，整个标签列被替换）。
- **喜欢的标签**：标记喜欢的标签，用于"发现"页推荐。

### 设置
- **背景设置**：为 SearchBar、SideBar、LyricsAndPlaylists、MusicPlayerBar、MusicLibrary、History、Settings、Discovery、PersonalCenter、SearchResults 等组件分别设置颜色 / 渐变 / 背景图片。
- **透明度**：SongItem、AlbumView 透明度。
- **行为**：播放列表行为设置（如在播放列表模式下，6 秒无操作后自动切回歌词模式）。
- **快捷键**：可自定义的全局快捷键，默认：
  - 空格：播放/暂停
  - 方向键左：上一曲 / 方向键右：下一曲
  - 方向键上：音量增加 / 方向键下：音量减小
  - `L`：切换歌词/播放列表
  - `/`：聚焦搜索框

## 环境要求

- Node.js >= 18
- 一个可访问的后端服务（本项目未包含后端代码）

## 运行

1. 安装前端依赖：

   ```bash
   npm install
   ```

2. 启动后端服务（示例地址 `http://127.0.0.1:5588`）。

3. 启动前端开发服务器：

   ```bash
   npm run dev
   ```

   开发服务器运行在 `http://127.0.0.1:3000`，并通过代理把 `/api` 转发到后端（见 `vite.config.js`）：请求前缀 `/api` 会被去掉后转发给后端。

   构建：

   ```bash
   npm run build
   ```

   预览构建结果：

   ```bash
   npm run preview
   ```

## 目录结构

```
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.png
├── src/
│   ├── main.js               # 入口，挂载 App
│   ├── App.svelte
│   ├── app.css
│   ├── page/                 # 路由页面与路由表
│   │   ├── mainRouter.js
│   │   ├── Main.svelte
│   │   ├── MusicLibrary.svelte
│   │   ├── Discovery.svelte
│   │   ├── History.svelte
│   │   ├── Settings.svelte
│   │   └── PersonalCenter.svelte
│   ├── lib/                 # 功能组件与逻辑
│   │   ├── pageApi/         # 后端 API 封装（搜索、音乐信息、歌单等）
│   │   ├── MusicPlayer/     # 播放器核心逻辑与播放栏
│   │   ├── LyricsAndPlaylists/ # 歌词、播放列表
│   │   ├── MusicLibrary/    # 专辑/歌单/全部视图
│   │   ├── Search/          # 搜索结果
│   │   ├── PersonalCenter/  # 上传、歌曲标签、喜欢的标签
│   │   ├── Settings/        # 背景/透明度/行为/快捷键设置
│   │   ├── History/         # 播放历史（IndexedDB）
│   │   ├── SongItem/        # 歌曲列表项
│   │   ├── GeneralComponents/ # 标签页等通用组件
│   │   ├── actions/portal.js
│   │   ├── SideBar.svelte, SearchBar.svelte
│   │   └── messagePrompt/   # 全局消息提示
│   └── utils/
│       └── request.js       # axios 实例与拦截器
├── LICENSE.txt              # GNU GPL v3
└── dist/                    # 构建产物
```

路径别名（见 `vite.config.js`）：

- `$lib` → `src/lib`
- `$page` → `src/page`
- `$utils` → `src/utils`

## API 约定

- axios 实例 `baseURL` 为 `/api`，请求超时 10 秒。
- 后端统一返回 `{ code, message, result }` 形式；`code === '0'` 表示成功，否则抛出业务错误。
- 歌词接口（`/api/music/lyrics/:id`）通过请求头 `X-Request-Type: lyrics` 标记，响应可能是 LRC 文本、base64 歌词数据或歌词对象。
- 接口封装集中在 `src/lib/pageApi/`（搜索、音乐信息、歌单、标签等）。

## 路由

| 路径 | 说明 |
| --- | --- |
| `/` | 重定向到 `/musicLibrary/album` |
| `/musicLibrary` | 音乐库（默认重定向到 `/musicLibrary/album`） |
| `/musicLibrary/album` | 专辑视图 |
| `/musicLibrary/playlist` | 歌单视图 |
| `/musicLibrary/all` | 所有音乐 |
| `/discovery` | 发现（按喜欢的标签推荐） |
| `/history` | 播放历史 |
| `/settings` | 设置（背景/透明度/行为/快捷键） |
| `/personalcenter` | 个人中心（上传、歌曲标签、喜欢的标签） |
| `/search` | 搜索结果 |

## 许可证

本项目以 GPL-3.0 协议授权，详见 [LICENSE.txt](LICENSE.txt)。
