# 哈尔滨工业大学本部三维校园漫游

**[打开网页版](https://liwenyu2002.github.io/hit-campus-3d/)**　[下载单文件漫游 · 约 228 MB](https://github.com/liwenyu2002/hit-campus-3d/releases/latest/download/HIT-Campus-3D.html)　[版本记录与校验文件](https://github.com/liwenyu2002/hit-campus-3d/releases)　[详细操作指南](docs/如何游览.txt)

**在线游览**　在手机或电脑浏览器中打开网页版即可，无需登录。先载入所选校区，再在后台接入相邻校园。可直接前往[主楼上空](https://liwenyu2002.github.io/hit-campus-3d/#view-0-0-0)、[二校区](https://liwenyu2002.github.io/hit-campus-3d/#view-1-0)、[和兴路校门](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-43-0)或[光追全景](https://liwenyu2002.github.io/hit-campus-3d/#pano-1)。

**离线游览**　把 `HIT-Campus-3D.html` 保存到电脑，用新版 Edge 或 Chrome 打开，无需解压。模型、贴图、全景和光影对照均可离线使用，打开实拍出处时需要联网。

[一校区体育场](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-10-0)的跑道、排水槽、足球场和[风雨操场](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-11-0)的球线现已贴合地形。新版同步修正了小巴经过坡道时的车身抖动，片尾回到主楼时树冠随积雪消融保持完整。

## v1.10.0 原画飞行与远景纹理

打开[主楼上空](https://liwenyu2002.github.io/hit-campus-3d/#view-0-0-0)，在「性能」中选「原画」。飞行时，树木、窗框等重复物件按 48 米区块筛选。长路缘和屋面复用原有的几何数据，只提交视野内需要的绘制范围。高空飞行时减少重复的环境反射计算，接近建筑时恢复近距离更新频率。

斜视路面和砖墙时，纹理采样跟随表面方向。相机根据离楼顶和地面的距离分配深度精度，减轻远处屋面、窗格和标线的闪动。低空掠过细枝、护栏等高对比边缘时仍可能看到轻微闪烁。

## v1.9.0 旧址复原与原画飞行

进入[主楼北侧 · 旧址复原](https://liwenyu2002.github.io/hit-campus-3d/#view-0-15-0)，点击围挡内的空地或地名旁的「复原」，看旧楼从地面升起。点楼体或「现状」即可收回。两栋楼可以独立切换，动画中途也能反向播放。开启系统的减少动态效果后直接切换。

也可在建筑索引中搜索[逸夫楼旧址](https://liwenyu2002.github.io/hit-campus-3d/#place-0-50)或[东力楼旧址](https://liwenyu2002.github.io/hit-campus-3d/#place-0-48)，点「复原旧楼」。切换校区会保留选择，刷新网页回到施工状态。拆前版本沿用旧影像建模，外立面和高度为近似值。

原画飞行保持原分辨率和抗锯齿。地形高度在载入时预计算，飞行时只上传变化的实例数据，反射和阴影分帧更新。

## v1.8.0 更新

- 从[雪景正面](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-17-3)看校庆「106」的圆环、镂空和红白立片。另可查看[哈工大星](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-9-0)、[二校区红球](https://liwenyu2002.github.io/hit-campus-3d/#walk-1-1-0)和[雕塑影像依据](docs/雕塑参考.md)。
- 核对[主楼塔冠与窗列](https://liwenyu2002.github.io/hit-campus-3d/#view-0-14-0)、[主楼北侧施工区](https://liwenyu2002.github.io/hit-campus-3d/#view-0-15-0)与[A20 暖廊楼梯](https://liwenyu2002.github.io/hit-campus-3d/#view-2-14-0)。施工部分按不同时点的照片近似还原，见[教学区与科学园记录](docs/教学区参考.md)。
- 从西大直街看[神舟名邸](https://liwenyu2002.github.io/hit-campus-3d/#view-0-16-0)和[教化电子大世界](https://liwenyu2002.github.io/hit-campus-3d/#view-0-17-0)。楼高、楼背及部分店面按[街区影像与地图](docs/街区参考.md)估算。
- 网页先载入所选校区的完整几何、通行数据和小尺寸贴图，进入后再补高清材质。包括漫游程序在内，首帧所需的数据约为一校区 10.17 MB、二校区 5.32 MB、科学园 7.46 MB，另计首页。手机切换二校区时可跳过仍在后台加载的相邻园区。单文件保留完整纹理，影片沿用 v1.7.1。

## 校园近景

一校区可从[诚意楼主入口](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-89-0)绕到[北端玻璃外挂电梯](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-160-0)，再去繁荣街看[网信办 22 号楼](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-159-0)。搜索“网信办”和“综合楼”会分别定位到两栋楼。

科学园可看[2A 栋长翼](https://liwenyu2002.github.io/hit-campus-3d/#view-2-12-1)、[玻璃楼梯间和弧形门厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-50-0)、[航天馆入口的火箭模型](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-51-0)与[卧震苍穹的两排展品](https://liwenyu2002.github.io/hit-campus-3d/#view-2-11-1)。机位支持手机竖屏和桌面横屏。

从[西大直街校名平台](https://liwenyu2002.github.io/hit-campus-3d/#view-0-10-0)出发，沿[右侧弯道](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-164-0)进校。可直接前往[美食长廊](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-161-0)、[乐收快递中心](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-162-0)、[风雨操场](https://liwenyu2002.github.io/hit-campus-3d/#view-0-11-0)和[正心楼后侧](https://liwenyu2002.github.io/hit-campus-3d/#view-0-12-0)。[正心楼 X2 暖廊](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-85-0)在靠近 A10 的一端分向 A08。

地形由 [Mapzen 高程瓦片](https://registry.opendata.aws/terrain-tiles/)估算。可以从[诚意楼旁](https://liwenyu2002.github.io/hit-campus-3d/#view-0-13-0)沿路向图书馆上坡。主楼、运动场与河道局部做了整平。坡度、平台标高、屋面和部分商铺顺序为近似值，地下场馆内部未建模。

## [四季工大 · 三维模拟航拍](https://liwenyu2002.github.io/hit-campus-3d/film/)

全片 3 分 35 秒，3840 × 2160，每秒 60 帧。配乐为 Sémø 的[《Utopia》](https://music.163.com/song?id=2698218482)。从一校区主楼出发，穿过彩虹暖廊追上小巴，再贴着马家沟水面一路飞进科学园。初雪中掠过二校区的红球和冰场，最后回到一校区，拉远看主楼和周围的楼群渐次亮灯。

[追上校车](https://liwenyu2002.github.io/hit-campus-3d/film/#t=32) · [A20 公寓](https://liwenyu2002.github.io/hit-campus-3d/film/#t=74) · [航天馆](https://liwenyu2002.github.io/hit-campus-3d/film/#t=79) · [卧震苍穹广场](https://liwenyu2002.github.io/hit-campus-3d/film/#t=86) · [二校区红球](https://liwenyu2002.github.io/hit-campus-3d/film/#t=161) · [主楼亮灯](https://liwenyu2002.github.io/hit-campus-3d/film/#t=197)

影片页可直接跳转到 28 个地点。进入网页漫游时不会下载影片。离线观影可下载 [4K 60 帧原片](https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.7.1/HIT-Four-Seasons-4K60.mp4) 或 [1080p 分享版](https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.7.1/HIT-Four-Seasons-HD.mp4)。

漫游同步更新了[卧震苍穹广场](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-7-0)的两段式航天展品、题石和护坡。还可以近看[周年雕塑和中央草坪](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-17-1)、主楼拱窗、[A20 公寓](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-6-0)的外墙细节与街区远景。装置反面、部分屋顶和外墙构件为估算。季节、灯光、穿窗飞行及跨校区转场为艺术演绎。

## 马家沟河流水面

[站在马家沟栈道看夕阳](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-49-1) · [从一校区看河湾](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-156-0) · [科学园桥上](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-1-1)

一校区、栈道与科学园的水面共用流场。波纹顺着河湾向下游移动，岸边减速，树影和日光随波纹起伏。站在岸边也可以观看。按 L 切换光照，雪后保留冰面。只在近处朝向河道时为静止镜头刷新水面，复用倒影，离开后停止额外刷新。

河道走向参考 [OpenStreetMap 河道中心线](https://www.openstreetmap.org/way/337969539) 和 [一匡桥至文道桥河段资料](https://hlj.cri.cn/2019-03-04/e9f17757-a02d-3134-d408-c3fc187e64f3.html)，流速和浪高为视觉估算。动态效果用于网页及单文件三维漫游。

## 一校区与科学园同场漫游

[一校区与科学园总览](https://liwenyu2002.github.io/hit-campus-3d/#view-0-8-0) · [马家沟栈道夕照](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-49-1) · [从工大嘉园上小巴](https://liwenyu2002.github.io/hit-campus-3d/#bus-0-7-0)

- 一校区和科学园在同一场景渲染。补全沿河道路、栈道、桥梁和护岸，支持连续步行、飞行和乘车。小地图同时显示两区。
- 按[11 月校方航拍约 00:24](https://tv.hit.edu.cn/2026/1103/c32a2239/page.htm)与[12 月近景](https://tv.hit.edu.cn/2026/1203/c31a2291/page.htm)重建[图书馆门前弧形下沉广场](https://liwenyu2002.github.io/hit-campus-3d/#view-0-9-0)，按[校方照片](https://med.hit.edu.cn/2021/0928/c13849a260301/page.htm)补齐[和兴路校门的 HIT 字柱](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-47-0)。
- 原画保留分辨率及桌面 4 倍抗锯齿。减少画外、遮挡物体的提交，飞行时分帧更新环境反射，按投影大小处理远处亚像素细节。停稳后继续多帧精细采样。手机使用较轻的反射和纹理。
- [小巴站序](https://www.hit.edu.cn/xybc/list.htm)按校方线路设置。行驶轨迹、桥梁标高、灯位、台阶级数和街区细节为估算。二校区仍为独立场景。更新适用于实时漫游，静态 GLB 与光追图沿用原版。

## 三片区地面与校园小巴

[查看 9 组地面对照](https://liwenyu2002.github.io/hit-campus-3d/surfaces/)　[坐前排出发](https://liwenyu2002.github.io/hit-campus-3d/#bus-0-0-0)　[电机楼外跟拍](https://liwenyu2002.github.io/hit-campus-3d/#chase-0-1-0)　[从航天馆上车](https://liwenyu2002.github.io/hit-campus-3d/#bus-2-2-0)

一校区、二校区和科学园增加近景沥青、铺砖、草地收边和带浮纹的排水设施。井盖、雨水篦子与铺装按模型估算。修正机械楼前、A08 公寓、体育场旁和科学园西侧的标线和路面衔接。

在一校区或科学园点“小巴”上车。拖动环视，点站名选站。乘车时按 C 切换内外视角，F 回正，空格暂停或继续，Esc 下车。手机可使用底部按钮。

站序参考[校方班车表](https://www.hit.edu.cn/xybc/list.htm)和[科学园站点调整通知](https://hqjt.hit.edu.cn/2026/1130/c7764a408536/page.htm)。往返共 20 次停靠，涉及 13 个站名。车辆外观参考星空涂装实车照片，座椅、仪表和行驶轨迹为推定。一校区与科学园共用场景，二校区独立。实时漫游更新不会改变预渲染全景。

![从空中俯瞰哈工大校园，第一人称飞行画面](docs/flight.jpg)

从一校区的西大直街校门出发，飞过主楼和暖廊，再切换到黄河路二校区、科学园与先研院。可在建筑索引中查找和兴路校门、A21、2E 和先研院。

- **三维漫游**　支持自由飞行、落地步行、暖廊换层和光照切换。左上角显示当前机位。
- **光追全景**　用鼠标或触屏环顾 12 个 Blender Cycles 预渲染机位。在 19 组同机位对照图上拖动分隔线，比较实时画面和光追静帧。
- **离线导出**　从首页导出三个片区的带贴图 GLB、合并模型或独立网页。GLB 保留基础模型和贴图，网页里的动态光影需在漫游中查看。

## 主楼、道路与科学园更新

[查看 8 组同机位对照](https://liwenyu2002.github.io/hit-campus-3d/updates/)　[走到主楼正门](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-65-0)　[西侧坡道](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-150-0)　[进入柱廊](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-151-0)

主楼台阶前改为灰色沥青。两侧的弧形坡道通到柱下，月牙形花带贴着石缘折回。门廊按[校方高位照片](https://map.hit.edu.cn/upload/photos/20230605094912557072233.jpg)与[近照](https://map.hit.edu.cn/upload/photos/202306050949101778818408.jpg)校正了柱形、踏面与停车位置。晴日和夕照参照[秋季视频](https://tv.hit.edu.cn/2026/1012/c32a2196/page.htm)显示灯笼和活动矮栏。暮蓝和雪后则按[夜景](https://tv.hit.edu.cn/2026/1128/c32a2279/page.htm)与[雪景](https://tv.hit.edu.cn/2026/1210/c32a2312/page.htm)收起临时陈设。

在[卧震苍穹广场](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-7-0)看大火箭，沿河过四号桥，在航天馆旁找到[快舟科普展区](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-46-0)。定位依据为[校园地图](https://map.hit.edu.cn/)、[四号桥示意图](https://hqjt.hit.edu.cn/2026/0825/c7764a400047/page.htm)和[游园实拍](https://www.meipian.cn/5gtv6s7v)，主展台位置估计仍有 8–12 米误差。

西大直街路口的斑马线与车道重新对齐。科创大厦前的两条重叠车道合并成一条弯道。三片区的路面现在分开处理沥青、铺装、草地边缘与标线。实时场景与导出模型已更新，预渲染全景和光影对照沿用原图。[查看实测与适用范围](docs/performance.md)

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

首次构建网页时，脚本会从 v1.7.1 的 Release 下载影片并校验 SHA-256。可预先把同版 `seasons.mp4` 放入 `dist/seasons.mp4` 复用本地缓存。仅构建离线版时无需下载影片。

合入 `main` 的页面或资源改动会触发 [GitHub Pages 构建与发布](.github/workflows/pages.yml)。仅部署 `dist/site/`，离线版通过 Releases 单独发布。

## 重建范围与资料

这是独立制作的校园重建，未获校方认证。A21 按 2026 年公开的施工影像呈现，位置对应原 2G 地块，2E 保留。部分楼高、背立面、暖廊连接和植被为估算，局部装饰可能穿过镜头。请勿用作测绘、施工或实地导航依据。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 ODbL 1.0 使用。详见[素材与许可](docs/credits.md)、[实拍资料索引](src/data/refs.json)和[科学园影像出处](resources/科学园影像出处.txt)。
