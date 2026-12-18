# 哈尔滨工业大学三维校园漫游

**[打开网页版](https://liwenyu2002.github.io/hit-campus-3d/)**　[下载单文件版 · 约 237 MB](https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.18.1/HIT-Campus-3D.html)　[GitHub Release v1.18.1](https://github.com/liwenyu2002/hit-campus-3d/releases/tag/v1.18.1)　[游览指南](docs/如何游览.txt)

手机和电脑都可以直接打开网页版。离线游览时，将 `HIT-Campus-3D.html` 保存到电脑，用新版 Edge 或 Chrome 打开，无需解压。模型、贴图、全景和光影对照都在文件里，查看外部参考资料时需要联网。

## 从哪里出发

| 场景 | 直达机位 |
| --- | --- |
| [哈尔滨 · 一校区](https://liwenyu2002.github.io/hit-campus-3d/#view-0-0-0) | [主楼门厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-168-0) · [图书馆中庭](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-172-0) · [学苑餐厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-191-0) |
| [哈尔滨 · 二校区](https://liwenyu2002.github.io/hit-campus-3d/#view-1-0-0) | [西门](https://liwenyu2002.github.io/hit-campus-3d/#walk-1-89-0) · [阳光大厅回廊](https://liwenyu2002.github.io/hit-campus-3d/#walk-1-83-0) · [图书馆数字阅读区](https://liwenyu2002.github.io/hit-campus-3d/#walk-1-87-0) |
| [哈尔滨 · 科学园与先研院](https://liwenyu2002.github.io/hit-campus-3d/#view-2-0-0) | [和兴路校门](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-43-0) · [航天馆序厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-54-0) · [南苑餐厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-64-0) |
| [威海校区](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-0) | [日月湖与音乐广场](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-3) · [图书馆圆形中庭](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-17) · [金海滩](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-21) |
| [深圳校区](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-0) | [H 栋主楼大厅](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-2) · [国际报告厅](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-13) · [大沙河畔](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-21) |
| [哈尔滨松北 · 空间环境地面模拟装置](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-0) | [园区林荫道](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-3) · [北极光科普厅](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-6) · [园区沙盘](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-16) |

## v1.18.1 二校区西门与道路 · 2026 年 12 月 18 日

从[西门](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.1#walk-1-89-0)向东走，左手是清泽楼。站在[碧水路](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.1#walk-1-90-0)可回望门房，也可以从[学义路](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.1#walk-1-91-0)沿公寓区向南走到十字路口。搜索「二区西门」即可回到入口。

按校图和校方实景重新对齐道路、围墙开口、路缘和小地图。门房外观及华山路下穿引道按可见资料估绘，详见[校图与街景依据](docs/校园围墙.md#二校区西门与碧水路)。

## v1.18.0 中俄联合校园与联发街 · 2026 年 12 月 18 日

从[西大直街校门](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.0#walk-0-14-0)进入，穿过树池就能看到[红顶塔楼](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.0#walk-0-235-0)。建筑索引搜「中俄」还可前往圣大联合学院石牌、A24、公示方案中的师生活动中心和[南岗博物馆](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.0#walk-0-242-0)。[看塔楼的高斯生成动画](https://liwenyu2002.github.io/hit-campus-3d/?v=1.18.0&splat=1#walk-0-235-0)或[下载当前视野的高斯点](https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.18.0/HIT-Joint.splat)。

「影像与建模依据」可以检索六张地图的 727 条记录。资料按需载入，离线版保留文字索引。详见[影像、机位与估绘范围](docs/中俄联合校园.md)。

移动时根据视野筛选树木、围墙和阴影，错开反射更新，降低高斯点历史帧的投影量。停止后恢复精细采样。[查看本机性能实测](docs/performance.md)。

## v1.17.0 高斯泼溅生成动画 · 2026 年 12 月 18 日

打开[主楼前](https://liwenyu2002.github.io/hit-campus-3d/?v=1.17.0&splat=1#walk-0-0-0)或[珍妮咖啡吧](https://liwenyu2002.github.io/hit-campus-3d/?v=1.17.0&splat=1#walk-0-233-1)，可以看到散开的光点沿弧线聚拢，逐渐显出建筑、材质和光影。六张地图都能用。按 **G** 开启高斯泼溅时，动画自动播放一次，约 3.4 秒。播放中可以移动或点「跳过」，结束后点「重播」可在当前机位再看一次。启用系统的「减少动态效果」时只手动播放。

## v1.16.1 高斯泼溅 · 2026 年 12 月 17 日

打开[主楼前](https://liwenyu2002.github.io/hit-campus-3d/?splat=1#walk-0-0-0)或[珍妮咖啡院门](https://liwenyu2002.github.io/hit-campus-3d/?splat=1#walk-0-232-0)，点左上角 **高斯泼溅**，也可按 **G** 原位切换。六张地图共用这个开关，切换时保留机位、光照和当前漫游。点选街景、室内或底部机位后，可以复制地址分享该机位和当前渲染模式。打开「性能」面板，选「显点」可观察[高斯点的形状和间距](https://liwenyu2002.github.io/hit-campus-3d/?splat=points#walk-0-0-0)。

高斯点取自现有模型的可见表面，沿用模型的估绘和材质。没有用校园实拍多视角照片训练。点「保存视野 .splat」可导出当前视野的三维高斯点，文件不含天空、遮挡后的表面和其他机位。详见[生成方式与文件说明](docs/高斯泼溅.md)。

## v1.15.1 校园围墙与瓦街的城市客厅 · 2026 年 12 月 17 日

在「建筑索引」搜 **围墙** 可以从街边看六处校界。沿[西大直街](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-231-0)走，能看到门卫室、铁艺围栏和地铁口之间的衔接。[松北智谷大街](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-22)的栏杆接到园区题名墙，小地图上的棕线标出了各段位置。

搜 **珍妮咖啡** 或 **城市客厅**，可以从[瓦街 1 号院门](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-232-0)上六级台阶，穿过木饰面走廊，到[一层咖啡吧](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-233-0)和书架旁。沿街立面参考实拍，位置、尺寸和室内布局为估绘。详见[照片、校图和墙线说明](docs/校园围墙.md)。

## v1.15.0 六地街景与题字 · 2026 年 12 月 17 日

打开「建筑索引」搜 **街景**，此版本设有 10 个地面视角。在「影像与建模依据」点地名回到模型，点右侧链接看原始影像。[街景校对记录](docs/街景校对.md)列出了七处校方全景和三组地面实拍的出处。

可从[校训石](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-3-0)、[寒地实验楼](https://liwenyu2002.github.io/hit-campus-3d/#walk-1-68-0)、[南苑餐厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-32-0)、[威海南门](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-1)、[深圳校训石](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-4)或[松北 B 座步道](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-21)出发。新增三套离线标牌字体，保留已有校名轮廓和实物题字，竖屏下重新取景以容纳长招牌。

## v1.14.0 湖岸与林荫 · 2026 年 12 月 17 日

从[清华信息大楼](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-27)的亲水平台向对岸看，可以看清题字墙、内凹的玻璃连廊和窗格塔楼。切换到[北大镜湖](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-35)，沿平台走动，观察柱脚、岸石和楼体在水中的倒影。

深圳、威海和松北共用分层树冠、窗面反射和局部阴影。[威海日月湖](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-3)调低了俯瞰高度，[松北实验楼](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-4)补了竖窗和侧立面细节。建筑尺寸、树种和远景仍含估绘。此次更新只涉及实时漫游，影片保留原剪辑。

## v1.13.0 深圳大学城 · 2026 年 12 月 17 日

从[三校全景](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-23)俯瞰大沙河两岸。哈工大、清华深圳国际研究生院和北京大学深圳研究生院在同一片场景里。原有 23 个深圳机位的链接保持不变。

- [清华南入口](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-25)往西是 [C 楼和湖面](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-26)、[信息大楼](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-27)与荷园。沿[学术长廊](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-29)向东南可以走到海洋大楼。
- 过秋实路到[北大深圳研究生院](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-32)，沿北岸走到[国际法学院](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-33)、[校友林](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-34)、[镜湖](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-35)和燕园。从[彩虹桥](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-37)可返回南岸。
- [北大汇丰商学院](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-41)的首层与[思考盒中庭](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-42)相通。[重建说明](docs/深圳校区.md)列出了资料来源和估绘范围。

威海、深圳和松北共用新的深度处理和地表遮蔽。威海补充湖岸浅水、图书馆窗框和林带，松北补充实验楼窗带、屋顶及街景。影片保留原剪辑。

## v1.12.0 同页漫游 · 2026 年 12 月 17 日

在顶栏选择一校区、二校区、科学园、威海、深圳或松北，窄屏手机点当前校区名称切换。六处共用同一张画布和操作栏。切换时保留光照和画质设置。用「建筑索引」搜索所有地点，用「室内」查看可进入的房间。

- [威海图书馆中庭](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-17)可以看到穹顶、环廊与总服务台。回到[日月湖](https://liwenyu2002.github.io/hit-campus-3d/#region-wh-3)可看岸边倒影。
- [深圳活动中心礼堂](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-7)补了分座、扶手和舞台灯具。[自习教室](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-5)和[荔园四食堂](https://liwenyu2002.github.io/hit-campus-3d/#region-sz-16)可以走近看家具。
- 松北的[科普厅](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-6)和[园区沙盘](https://liwenyu2002.github.io/hit-campus-3d/#region-sim-16)为漫游设计。地球仪按海岸线数据绘制。
- 本部更新了主楼门厅、图书馆咖啡吧、正心楼、诚意楼、阳光大厅、二校区图书馆和航天馆的部分材质与陈设。

室内的座次、尺寸、灯具和展品细节含估算。此版更新实时三维场景。《四季工大》影片沿用 v1.11.5。

## v1.11.5 游览路线 · 2026 年 12 月 15 日

**冬日二校区**　从[二校区主楼](https://liwenyu2002.github.io/hit-campus-3d/film/#t=153)沿中轴飞过红球花园和图书馆，向东经过球场，在水资源工程中心旁转上 [H11 暖廊](https://liwenyu2002.github.io/hit-campus-3d/film/#t=171)。越过体育场东侧，沿[交通学院](https://liwenyu2002.github.io/hit-campus-3d/film/#t=176)、土木学院楼、穹顶楼和天香餐厅一路向西。穿过[学生公寓区](https://liwenyu2002.github.io/hit-campus-3d/film/#t=184)，沿 H02 暖廊南下，经锦绣楼、清泽楼和林荫道回到[阳光大厅](https://liwenyu2002.github.io/hit-campus-3d/film/#t=194)。

**从风雨操场北门走到冰场**　打开[北门台阶](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-194-0)，下楼到[地下大厅](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-195-0)。往西是[冰上运动馆](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-204-0)，往东可沿走廊去[羽毛球馆](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-198-0)和[篮球馆](https://liwenyu2002.github.io/hit-campus-3d/#walk-0-201-0)。在本部点「室内」→「室内空间」，展开楼名即可选机位。各楼只复原了部分公共空间，详见[室内路线和实景对照](docs/实景核对与室内.md)。

**夜游木道**　[沿暖白灯带步行](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-71-2)，从林间转角走上直路，经过[松果形桥头灯](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-68-2)。桥上保留沥青车道、抬高的石板人行道和带白色鹤纹的墨绿栏杆。

**穿过松林**　从[林间木栈道](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-70-1)沿路走向河湾。小地图上棕色线是木栈道，金点是[桥头灯](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-68-2)。也可直接看[雪后林道](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-70-3)。树高、株距和林下小径走向按影像估算。

**在科学园看地块变迁**　打开[A21 公寓建设区](https://liwenyu2002.github.io/hit-campus-3d/#place-2-5)，或在「建筑索引」搜「2G」。默认的「现状平地」已移除气膜。点「施工气膜」复原施工时期的白色气膜，点「原 2G 栋」查看拆前建筑。后方的 [2E 生命科学楼](https://liwenyu2002.github.io/hit-campus-3d/#place-2-18)始终保留。想在林间散步，可直接到桥头灯旁的[落叶松林木栈道](https://liwenyu2002.github.io/hit-campus-3d/#walk-2-67-0)。

**切换园区**　在首页点校区名称，进入三维漫游后随时从顶栏切换。威海、深圳和松北共 90 个机位，展开小地图可点击名称或红点。

外景依据公开地图和影像估建，部分门厅、教室和展厅可步入。松北的科普厅和沙盘为漫游设计。各场景的资料和可游览范围见[威海校区](docs/威海校区.md)、[深圳校区](docs/深圳校区.md)和[松北园区](docs/大科学工程.md)建模记录。

![从空中俯瞰哈工大校园，第一人称飞行画面](docs/flight.jpg)

## 怎么操作

| 操作 | 键鼠 |
| --- | --- |
| 移动与加速 | W / A / S / D 移动，按住 R 加速 |
| 起飞与落地 | 空格上升，Shift 下降，松开悬停 |
| 环视 | 拖动画面转向，滚轮调整视野。点画面或按 F 锁定鼠标，Esc 释放 |
| 本部暖廊与机位 | 靠近可通行的暖廊入口按 V 换层，点小地图空地可直接落地 |
| 高斯泼溅 | G 原位切换。开启后按 P 选择连续表面、显点或保存视野 |
| 界面和光照 | H 隐藏界面。按 L 切换光照，P 查看性能。在本部按 B 切换街区 |

**手机**　推荐直接打开[网页版](https://liwenyu2002.github.io/hit-campus-3d/)。左手推摇杆移动，右手滑动环视，用右侧箭头升降。可双指缩放，点省略号展开其他工具。部分手机的文件预览器无法运行网页脚本。在没有外网时，可将 [Mac 扫码工具](tools/手机扫码打开校园漫游.command) 与单文件版放在同一文件夹，通过可信的同一局域网访问。需 Python 3.9 或更新版本，按 Ctrl+C 结束。

**如果画面卡顿**　本部按 P 查看渲染设备，试用「流畅」模式。威海、深圳和松北可关闭「原画」。使用双显卡的 Windows 电脑可在系统的图形设置中给浏览器指定高性能显卡，开启浏览器图形加速后彻底重启浏览器。设备不支持 WebGL 2 时，可从首页直接进入预渲染全景。

| 地面视角 | 手机界面 |
| --- | --- |
| ![校园地面机位](docs/main.jpg) | <img src="docs/mobile.jpg" width="188" alt="手机上的漫游界面"> |

## 本部的其他路线与影像

- [一校区与科学园总览](https://liwenyu2002.github.io/hit-campus-3d/#view-0-8-0)可看到马家沟沿线。两区连通，可以步行、飞行或[乘小巴](https://liwenyu2002.github.io/hit-campus-3d/#bus-0-0-0)。二校区单独加载。乘车时点站名选站，按 C 切换内外视角，F 回正，空格暂停或继续，Esc 下车。
- 进入[主楼北侧](https://liwenyu2002.github.io/hit-campus-3d/#view-0-15-0)，点围挡内的地块或「复原」，可分别查看[逸夫楼](https://liwenyu2002.github.io/hit-campus-3d/#place-0-50)和[东力楼](https://liwenyu2002.github.io/hit-campus-3d/#place-0-48)拆前的外观。再点楼体或「现状」收回。
- [光追全景](https://liwenyu2002.github.io/hit-campus-3d/#pano-1)提供 12 个预渲染机位。[光影对照](https://liwenyu2002.github.io/hit-campus-3d/#compare-1)有 19 组同机位画面，可拖动分隔线比较。预渲染影像保留制作时的场景，部分建筑和施工状态与实时漫游有差异。
- [《四季工大》模拟航拍](https://liwenyu2002.github.io/hit-campus-3d/film/)全长 3 分 35 秒，分为 41 个章节。可从[桥头灯](https://liwenyu2002.github.io/hit-campus-3d/film/#t=122)看松林入冬，或跳到[飞越二校区暖廊](https://liwenyu2002.github.io/hit-campus-3d/film/#t=171)和[主楼亮灯](https://liwenyu2002.github.io/hit-campus-3d/film/#t=197)。下载 [4K60 HEVC 版](https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.11.5/HIT-Four-Seasons-4K60-HEVC.mp4)或 [1080p 分享版（约 50 MB）](https://github.com/liwenyu2002/hit-campus-3d/releases/download/v1.11.5/HIT-Four-Seasons-HD.mp4)。另有[主楼及街区对照](https://liwenyu2002.github.io/hit-campus-3d/updates/)和[地面细节对照](https://liwenyu2002.github.io/hit-campus-3d/surfaces/)。
- 在首页的「下载与导出」（离线版为「离线导出」）可导出本部三个片区及合并模型的 GLB。GLB 保留基础网格和贴图，新增园区、动态光照和交互效果请在网页中查看。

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
- `src/inside51.js` 保存本部室内机位，`src/regions/` 包含威海、深圳和松北场景。
- `src/data/` 保存建筑索引和参考资料，`resources/` 保存模型和影像分片。
- `scripts/` 负责构建、单文件打包和校验。`src/mobile/` 提供触屏界面适配。

## 网页版构建和发布

执行 `npm run build:pages` 会构建并校验单文件版，再把网页和按需加载的资源写入 `dist/site/`。可用 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/site` 在本机预览，然后访问 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。

首次构建网页时，脚本会从 v1.11.5 的 Release 下载影片并校验 SHA-256。可预先把同版 `seasons.mp4` 放入 `dist/seasons.mp4` 复用本地缓存。仅构建离线版时无需下载影片。

合入 `main` 的页面或资源改动会触发 [GitHub Pages 构建与发布](.github/workflows/pages.yml)。仅部署 `dist/site/`，离线版通过 Releases 单独发布。

## 重建范围与资料

本项目为独立重建。楼高、背立面、室内陈设、场地高差和通道位置含估算。可行走范围只表示模型中的路线，实地开放情况以学校和场馆通知为准。请勿用于导航、测绘或施工。

本部地形参考 [Mapzen 高程瓦片](https://registry.opendata.aws/terrain-tiles/)，地图数据来自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。可在本部点「影像与依据」查看原始资料，也可查阅[素材来源](docs/credits.md)、[实拍索引](src/data/refs.json)、[科学园影像](resources/科学园影像出处.txt)、[雕塑](docs/雕塑参考.md)、[教学区](docs/教学区参考.md)和[街区](docs/街区参考.md)的建模记录。
