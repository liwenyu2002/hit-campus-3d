# 哈尔滨工业大学本部三维校园漫游

**[打开网页版](https://liwenyu2002.github.io/hit-campus-3d/)**　[下载单文件漫游 · 约 223 MB](https://github.com/liwenyu2002/hit-campus-3d/releases/latest/download/HIT-Campus-3D.html)　[版本记录与校验文件](https://github.com/liwenyu2002/hit-campus-3d/releases)　[详细操作指南](docs/如何游览.txt)

**在线游览**　在手机或电脑浏览器中打开网页版即可，无需登录。首页约 2.3 MB，首次进入三维场景会按所选片区加载约 43–57 MB 的模型和贴图。可直接前往[主楼上空](https://liwenyu2002.github.io/hit-campus-3d/#view-0-0-0)、[二校区](https://liwenyu2002.github.io/hit-campus-3d/#view-1-0)、[和兴路校门](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-43-0)或[光追全景](https://liwenyu2002.github.io/hit-campus-3d/#pano-1)。

**离线游览**　把 `HIT-Campus-3D.html` 保存到电脑，用新版 Edge 或 Chrome 打开，无需解压。模型、贴图、全景和光影对照均可离线使用，打开实拍出处时需要联网。

![从空中俯瞰哈工大校园，第一人称飞行画面](docs/flight.jpg)

从一校区的西大直街校门出发，飞过主楼和暖廊，再切换到黄河路二校区、科学园与先研院。可在建筑索引中查找和兴路校门、A21、2E 和先研院。

- **三维漫游**　支持自由飞行、落地步行、暖廊换层和光照切换。左上角显示当前机位。
- **光追全景**　用鼠标或触屏环顾 12 个 Blender Cycles 预渲染机位。在 19 组同机位对照图上拖动分隔线，比较实时画面和光追静帧。
- **离线导出**　从首页导出三个片区的带贴图 GLB、合并模型或独立网页。GLB 保留基础模型和贴图，网页里的动态光影需在漫游中查看。

## 怎么飞

| 操作 | 键鼠 |
| --- | --- |
| 移动与加速 | W / A / S / D 移动，按住 R 加速 |
| 起飞与落地 | 空格上升，Shift 下降，松开悬停 |
| 环视 | 点击画面或按 F 捕获鼠标，Esc 释放。也可以拖动，滚轮调视野 |
| 暖廊与机位 | 靠近可通行的暖廊入口按 V 换层，点小地图空地可直接落地 |
| 光影与界面 | L 切换光照，B 切换街区，H 隐藏界面，P 查看性能 |

**手机**　推荐直接打开[网页版](https://liwenyu2002.github.io/hit-campus-3d/)。左手推摇杆移动，右手滑动环视，用右侧箭头升降。双指缩放，点省略号展开其他工具。部分手机的文件预览器无法运行网页脚本。在没有外网时，可将 [Mac 扫码工具](tools/手机扫码打开校园漫游.command) 与单文件版放在同一文件夹，通过可信的同一局域网访问。需 Python 3.9 或更新版本，按 Ctrl+C 结束。

**如果画面卡顿**　进入三维漫游后按 P 查看浏览器实际选用的渲染设备，尝试“流畅”模式。使用双显卡的 Windows 电脑可在系统的图形设置中给浏览器指定高性能显卡，开启浏览器图形加速后彻底重启浏览器。设备不支持 WebGL 2 时，可从首页直接进入预渲染全景。

| 地面视角 | 手机界面 |
| --- | --- |
| ![校园地面机位](docs/main.jpg) | <img src="docs/mobile.jpg" width="188" alt="手机上的漫游界面"> |

## 从源码运行

下载并解压仓库或克隆到本地，打开根目录的 `index.html`。四个网页和 `resources/` 需要保持相对位置。只想游览的话，下载上方的单文件版即可。

修改源码后，使用 Node.js 20 或更新版本构建。首次安装依赖需要联网。

```sh
npm ci
npm run build
npm test
```

生成的单文件位于 `dist/哈工大本部-单文件漫游.html`。改名为 `HIT-Campus-3D.html` 即可分享。测试会检查 4 个页面、11 个模型数据块和 50 张影像。

- `src/viewer.js`、`src/viewer.html` 包含三维场景、交互逻辑和界面。
- `src/data/` 保存机位与参考资料，`resources/` 保存模型和影像分片。
- `scripts/` 负责构建、单文件打包和校验。`src/mobile/` 提供触屏界面适配。

## 网页版构建和发布

执行 `npm run build:pages` 会构建并校验单文件版，再把网页和按需加载的资源写入 `dist/site/`。可用 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/site` 在本机预览，然后访问 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。

合入 `main` 的页面或资源改动会触发 [GitHub Pages 构建与发布](.github/workflows/pages.yml)。仅部署 `dist/site/`，离线版通过 Releases 单独发布。

## 重建范围与资料

这是独立制作的校园重建，未获校方认证。A21 按 2026 年公开的施工影像呈现，位置对应原 2G 地块，2E 保留。部分楼高、背立面、暖廊连接和植被为估算，局部装饰可能穿过镜头。请勿用作测绘、施工或实地导航依据。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 ODbL 1.0 使用。详见[素材与许可](docs/credits.md)、[实拍资料索引](src/data/refs.json)和[科学园影像出处](resources/科学园影像出处.txt)。
