# ADOFAI 轨道研究室 · Track Lab

**[在线打开知识库](https://korlrizy.github.io/ADOFAI-Track-Lab/)** · [下载单文件 HTML](https://github.com/KorLrizy/ADOFAI-Track-Lab/raw/refs/heads/main/index.html) · [下载完整 ZIP](https://github.com/KorLrizy/ADOFAI-Track-Lab/archive/refs/heads/main.zip) · [霜翎雪花编辑器](https://korlrizy.github.io/Rime-Studio/)

一组给《冰与火之舞》谱师的中文笔记和交互实验。一个 HTML 收录六个实验、14 张可放大图解和事件速查，支持搜索、收藏与明暗主题。先动手改参数，再读下面的推导。手机和电脑都可以用，不需要登录或安装 Mod。

[![十瓣雪花全景：浅色线是一组二十步的路径，绿色圈是轴心球，黄点是移动球](docs/figures/05a-wheel.svg)](docs/05-loop.md)

**看图入门：** [整朵雪花 → 第一步的圆弧 → 走回同一块砖 → 八组循环](docs/05-loop.md) · [从半瓣设计自己的雪花](docs/06-snow.md)

**V6.1 · 暖纸阅读版**：连续宽轨与琥珀色瓣尖，宋体标题、代码高亮和参数微调。章节目录恢复快速开合，其他界面保留舒缓动效；需要时可在页底开启「减少动效」。动效不改变实验计时。

## 按问题查找

| 想解决的问题 | 阅读 | 在线实验 |
|---|---|---|
| 不改落点时间，如何把长方形折成切角三角形？ | [01 · 等时变换](docs/01-timing.md) | [276 ↔ 184 BPM](https://korlrizy.github.io/ADOFAI-Track-Lab/#01-timing) |
| 为什么附点楼梯能变成五角星？ | [02 · 两步的净转向](docs/02-stars.md) | [切换星角数量](https://korlrizy.github.io/ADOFAI-Track-Lab/#02-stars) |
| 等间隔连打如何铺出波浪、蛇形和花瓣？ | [03 · 逐步反推速度](docs/03-curves.md) | [六种几何规则](https://korlrizy.github.io/ADOFAI-Track-Lab/#03-curves) |
| 假球如何跟随旋转轨道且换轴不跳？ | [04 · 三角形案例](docs/04-pivot.md) | [换轴前后 / 关闭补偿](https://korlrizy.github.io/ADOFAI-Track-Lab/#04-pivot) |
| 十瓣雪花为什么八组就能循环？ | [05 · 十瓣案例](docs/05-loop.md) | [屏幕与局部坐标](https://korlrizy.github.io/ADOFAI-Track-Lab/#05-loop) |
| 修改一瓣，怎样保持全图自动闭合？ | [06 · 雪花设计](docs/06-snow.md) | [镜像与旋转](https://korlrizy.github.io/ADOFAI-Track-Lab/#06-snow) |

**[在线事件速查](https://korlrizy.github.io/ADOFAI-Track-Lab/#guide)** · **进阶阅读：** [从数学问题到谱面事件：坐标系、曲线、投影与检查清单](docs/field-guide.md)。

## 先做三个小实验

1. 进入第 04 章，先点「换轴前」再点「换轴后」。两球颜色互换，但占据的位置不变。关掉补偿再试一次。
2. 进入第 05 章，跳到 80 拍终点，切到固定背景。比较「看起来回到原处」与「回到了同一瓣」的区别。
3. 进入第 01 章，观察 276 和 184 两侧的相同落点时刻；把速度改为 230，看六组为什么不够闭合。

## 离线使用和维护

- **只要一张卡**：点击章节右上角的下载图标导出单章原版，用浏览器打开下载文件。该章的文字、样式、图形和交互全部内嵌；跨章跳转需要同目录的其他页面。GitHub 的源码预览不会执行脚本。
- **完整离线版**：直接下载并用浏览器打开 `index.html` 即可，无须配套目录。也可解压完整 ZIP。`demos/` 是六个独立页面，`docs/` 是可在 GitHub 直接阅读的正文。外部参考链接需要联网。
- **二次编辑**：用 Node.js 20+，执行 `npm ci --ignore-scripts`。修改 `docs/` 正文或 `src/` 源码，运行 `npm run build` 和 `npm test`，提交生成的首页、速查页、`docs/figures/` 和 `demos/`。线上是静态站点，不需要服务器端应用。
- **阅读版源码**：`src/reader/` 包含主界面、交互、动效、字体和排版，`assemble.js` 将其与各章内容组装成 `index.html`。旧的在线单章地址会跳转至相应章节；本地直接打开单章文件不跳转。标题及粗体字形子集使用 Noto CJK（[SIL OFL 1.1](src/reader/fonts/OFL.txt)）。
- **修改配图**：图解由 [`src/figures.js`](src/figures.js) 生成，与动画共用 [`src/geometry.js`](src/geometry.js)。在 Markdown 中引用 `figures/图名.svg`。构建时图形直接嵌入 HTML，断网或单独保存一章都能点图放大。不要只修改生成的 SVG，否则下次构建会覆盖。
- **测试范围**：几何公式、闭合误差、换轴连续性、离线 DOM 交互和相对链接。不模拟 Unity、真实判定、手机浏览器下载权限或全部事件机制。

## 来源与边界

案例参考 [노가다 크루 · Silentroom – 1KXYZ∅（None-effect）](https://www.youtube.com/watch?v=ImHu3mvX4Hg)，曲目信息见 [VGMdb](https://vgmdb.net/album/161808)。分析依据是该版本的谱面数据与演示截图；文中砖号按 JSON 的 `floor` 字段，视频时间用于定位，不作为精确计时依据。其他版本的砖号可能不同。

这里区分了原文件记录、等效模型与可行的设计思路。不能仅凭成品确定作者使用了哪款工具或创作顺序。本站只提供静音几何示意和研究笔记，不分发原曲、完整谱面、视频、截图或游戏素材。独立社区项目，与游戏官方无隶属关系。

原创代码与文档使用 [MIT 许可](LICENSE)，不涵盖第三方作品。欢迎在 [Issues](https://github.com/KorLrizy/ADOFAI-Track-Lab/issues) 中附上章节、参数与复现步骤进行纠错。
