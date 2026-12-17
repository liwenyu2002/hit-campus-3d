# 地图、素材与许可

## 地图和建筑

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，采用 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。

建筑位置、轮廓、材质和标识参考学校公开资料、校园影像及地图重建。三维页面的“影像资料”可跳转至来源，另见[参考索引](../src/data/refs.json)与[科学园和先研院资料](../resources/科学园影像出处.txt)。原始图片、视频、校标和题字的相应权利归各自权利人所有。模型中的施工状态、天空、交通和灯光仅用于场景展示。

松北原创展厅的地球仪采用 [Natural Earth 1:110m Land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) 海岸线，按等距圆柱投影量化为 2048 × 1024 网格并存入 `src/data/coast.json`，不含行政区划。数据属于[公有领域](https://www.naturalearthdata.com/about/terms-of-use/)。极光和云带为程序绘制。

## 深圳大学城

清华、北大和公共区域参照[哈工大校图](https://www.hitsz.edu.cn/33/list.htm)、[清华校园相册](https://www.sigs.tsinghua.edu.cn/xy_8084/list2.htm)与[北大校园地图](https://www.pkusz.edu.cn/zjny/xydt1.htm)。地名与用地相对位置参考 [OpenFreeMap](https://openfreemap.org/) 和 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 提供的数据。各建筑来源及范围见[深圳校区说明](深圳校区.md)。

## 地势

[Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) · [原始数据与署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。模型使用 Terrarium 12/3488/1461 与 12/3489/1461。以街区尺度滤波，按主楼平台、运动场和马家沟河道约束调整。存储的 20 米间距网格属于插值结果，不代表实测精度。

常规构建直接使用已提交的网格。若要重建，安装 Python、NumPy、SciPy 和 Pillow，执行 `python3 scripts/relief.py`。脚本将高程瓦片缓存至 `dist/terrarium/`，并重新写入 `src/data/relief.json`。

## 环境和植被

以下环境贴图与材质使用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。

- Poly Haven 天空　[Kloofendal 38d](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) · [Kloofendal 48d](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)
- Poly Haven 铺地与墙面　[Asphalt 04](https://polyhaven.com/a/asphalt_04) · [Brick Pavement 02](https://polyhaven.com/a/brick_pavement_02) · [Concrete Pavement 03](https://polyhaven.com/a/concrete_pavement_03) · [Granite Tile](https://polyhaven.com/a/granite_tile) · [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02)
- Poly Haven 室内　[Oak Veneer 01](https://polyhaven.com/a/oak_veneer_01) · [Marble 01](https://polyhaven.com/a/marble_01) · [Terrazzo Tiles](https://polyhaven.com/a/terrazzo_tiles)
- Poly Haven 立面　[Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02) · [Granite Wall](https://polyhaven.com/a/granite_wall) · [Brick Wall 005](https://polyhaven.com/a/brick_wall_005)
- Poly Haven 草坪与灌木　[Grass Ground](https://polyhaven.com/a/grass_ground) · [Shrub 03](https://polyhaven.com/a/shrub_03)
- TerrainTale 乔木　[Ash Tree Large](https://terraintale.com/library/realistic-surfaces/ash-tree-large) · [Birch Tree](https://terraintale.com/library/realistic-surfaces/birch-tree)　树皮素材来自 [ambientCG](https://ambientcg.com/)

叶簇纹理来自 [ez-tree](https://github.com/dgreenheck/ez-tree/blob/main/src/app/public/textures/LICENSE.md)，© 2024 Daniel Greenheck，采用 [MIT 许可](../licenses/ez-tree.txt)。

## 渲染与图标

- [Three.js](https://threejs.org/) · [MIT 许可](../licenses/three.txt)
- [Lucide](https://lucide.dev/) · [图标许可全文](../licenses/lucide.txt)
- 全景和光追静帧使用 [Blender Cycles](https://www.blender.org/) 渲染。浏览器端使用 WebGL 2。

上述许可分别适用于对应的素材与软件。

## 四季工大

配乐为 Sémø 的[《Utopia》](https://music.163.com/song?id=2698218482)。

科学园卧震苍穹广场的展品轮廓、字样、题石和台阶参考[哈工大校园参观攻略中的冬季实景](https://finance.sina.com.cn/wm/2024-01-03/doc-inaafpka4486554.shtml)。题石正面沿照片描摹，背面和厚度依据可见轮廓估算。

106 周年装置的造型与铭牌参考[哈工大电视台 2026 年 8 月影像](https://tv.hit.edu.cn/2026/0814/c32a2067/page.htm)。根据正面影像估算支架和厚度，场景按校庆期间布置。屋顶、室内和校园外围建筑采用近似模型。影片中的季节、开放的暖廊端窗、飞行路径和夜景照明为模拟效果。

### 实时漫游材质

`node scripts/surface-pack.cjs <素材目录>` 可从本地 Poly Haven 原素材生成两个 WebP 材质包，普通构建直接使用已提交的文件。每种材质使用 1K 的 `<id>_Diffuse.jpg`、`<id>_nor_gl.jpg` 和 `<id>_Rough.jpg`。前两路法线和粗糙度合并到一张图。天空使用 `kloofendal_48d_partly_cloudy_puresky_hdri.hdr`。木饰面、石材与街区地表均按模型尺寸投影，未对这些建筑做逐面摄影测量。

### 乔木与草本

威海、深圳、松北的阔叶树冠和深圳水岸草本取自 Poly Haven 的 [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree)、[Tree Small 02](https://polyhaven.com/a/tree_small_02) 和 [Shrub 03](https://polyhaven.com/a/shrub_03)。模型和纹理按 [CC0](https://polyhaven.com/license) 使用。植物作为景观示意，树种及种植位置未做实地普查。校园照片仅作建模参考。

普通构建直接读取 `src/data/canopy.json`。如需重做图集，将三套 1K glTF 文件、同名二进制网格、全部 `*_diff_1k.jpg` 和原名 1K PNG 透明遮罩放在同一目录，执行 `python3 scripts/canopy.py <素材目录>`。脚本需要 NumPy、Pillow 和支持 C++17 的编译器。每种植物沿三个方向投影，每个方向有四个深度层和一个远景全貌，并记录近景网格的起伏。原始网格不随网页分发。

### 街景与标牌字形

[街景校对记录](街景校对.md)列出六地的地面参考和估绘范围。已有校名和实物门额沿用原有轮廓。其余部分使用以下 SIL Open Font License 1.1 字体，经裁剪并改为独立的内部名称，许可随离线文件保留。

- [Noto Sans SC](https://fontsource.org/fonts/noto-sans-sc) 的 600 字重用于中英文标牌，内部名 CampusSans。[许可](../licenses/notosanssc.txt)
- [Ma Shan Zheng](https://fontsource.org/fonts/ma-shan-zheng) 用于部分校训和书写体，内部名 CampusBrush。[许可](../licenses/mashanzheng.txt)
- [思源宋体](https://github.com/adobe-fonts/source-han-serif) 用于展陈、部分繁体字和符号，内部名 CampusSong。[许可](../licenses/hanserif.txt)
