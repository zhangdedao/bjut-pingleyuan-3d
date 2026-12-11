# 北京工业大学平乐园校区 3D

**[在线游览北工大平乐园 3D 校园 →](https://zhangdedao.github.io/bjut-pingleyuan-3d/)** · 桌面浏览器打开即玩，支持纯离线单文件运行。

在浏览器里云逛北京工业大学平乐园校本部和西区：既可以从空中俯瞰全校布局，也能沿银杏大道步行、自由飞行，或查看宿舍、教学楼与运动场。校园图鉴收录 **87 条建筑、构筑物与候选位置记录**，模型路网覆盖 **97 个可导航地点**。

![平乐园校区三维模型鸟瞰](docs/images/campus-preview.jpg)

> **关于这个项目（说明）**  
> 本项目是作者平时在 GPT 额度用不完时顺手攒出来的业余小作品，用来打发额度、纯属图一乐。场景与代码主要由 GPT 基于公开地图和网络资料生成；所参考的街景、平面图及公开照片大多年代较早，可能与平乐园校区如今的实际建筑外观存在出入。此外，模型中仍难免存在部分穿模 Bug、细节偏差或缺少一手实景核实的地方，仅供线上云逛娱乐，请勿作为精确测绘或实地导航依据。

## 怎么逛

| 功能 | 操作方式 |
|---|---|
| **鸟瞰 / 步行 / 飞行** | 鼠标拖动旋转、滚轮缩放；步行用 `WASD` 移动；飞行模式下 `WASD` 移动、`Space` 上升、`C` 下降 |
| **自动游览** | 点击工具栏「游览」进入自动运镜沉浸模式，按 `Space` 暂停或继续 |
| **找楼与导航** | 在「校园图鉴」切到「全部楼宇」，搜索楼名、简称或宿舍编号，依次点选「设为起点」与「导航到此」 |
| **换季与调光** | 默认按北京时间自动匹配当季与日照，可手动切换春、夏、秋、冬及晴天/夜景（[银杏大道四季同机位对照 →](https://zhangdedao.github.io/bjut-pingleyuan-3d/docs/compare/ginkgo-seasons.html)） |
| **快捷取景** | 点击「取景」直达逸夫图书馆、奥运场馆、南/北田径场、西门钟楼及宿舍门厅等预设视角；也支持在网址后附加 `?camera=<机位名>` 分享特定视角 |

## 离线下载

构建产物内嵌 Three.js r160 与全部场景数据，**单文件零外部依赖**，无网络环境也可使用地图、导航与季节切换：

- **单文件离线版（约 5.0 MB）**：下载后用支持 WebGL 的桌面浏览器直接打开即可。  
  [下载 BJUT-Pingleyuan-3D-Campus.html](https://github.com/zhangdedao/bjut-pingleyuan-3d/releases/latest/download/BJUT-Pingleyuan-3D-Campus.html)
- **完整离线包（约 9.5 MB）**：下载 ZIP 并完整解压，双击根目录的 `index.html`（或 `北工大平乐园3D校园.html`）。随包附带逐栋核对、前后对照与资料索引。  
  [下载 BJUT-Pingleyuan-3D-Offline.zip](https://github.com/zhangdedao/bjut-pingleyuan-3d/releases/latest/download/BJUT-Pingleyuan-3D-Offline.zip)

## 建模依据与当前精度

- **数据来源**：平面位置依据 OpenStreetMap、校方平面图和整理后的建筑轮廓；外墙、屋顶和入口按可辨认的校方照片、公开街景或设计资料校对。
- **已知局限**：楼高、实际门槛、道路断面及院内接缝的公开证据覆盖各有差异，部分未核实区域以估值或候选范围表示，导航终点通常落在模型路网接入点。
- **在线对照**：[建筑逐栋核对（在线查看）](https://zhangdedao.github.io/bjut-pingleyuan-3d/docs/compare/buildings.html) · [改模记录与待补机位](docs/资料索引.md)

<details>
<summary>展开查看近期改模记录</summary>

最近一轮更新了 13 号宿舍的西墙与门厅、14 号宿舍的北墙局部、信息楼东楼的窗列，以及南田径场围网转角；西门外与第一教学楼增加了观察机位，北门附近两个待核对象以地图候选范围显示。

</details>

仓库仅保留模型生成的预览、前后对照与公开来源链接，第三方原始照片、商业街景和卫星截图未纳入仓库。

## 欢迎纠错

如果你也是北工大校友或在校生，逛的时候发现了明显的穿模、漏楼，或者手头有 [待补机位](docs/资料索引.md) 的近照，欢迎直接 [提交校对 Issue](https://github.com/zhangdedao/bjut-pingleyuan-3d/issues/new/choose) 反馈（等下次额度又用不完时顺手修掉）。

## 仓库目录

| 路径 | 内容 |
|---|---|
| [src/](src/) | 模块化源码：HTML 骨架、样式、Three.js 依赖、校园/城市/植物数据与 13 个功能脚本模块 |
| [scripts/](scripts/) | 零依赖 Node.js 单文件拼装脚本（`build.cjs`），输出至 `dist/index.html` |
| [docs/](docs/) | 逐栋核对、场景对照（英文路径 + WebP 压缩图）、建模来源与验收说明 |
| [tests/](tests/) | 回归验证脚本与 OpenStreetMap 校验样本 |
| [.github/](.github/) | 自动测试/部署 GitHub Pages 与 Release 工作流，以及校友反馈 Issue 模板 |

## 本地构建与验证

需要 Node.js 18+，无需安装任何第三方 npm 依赖：

```sh
# 1. 从 src/ 拼装单文件离线版到 dist/index.html
npm run build

# 2. 构建并运行全部回归测试（地理、屋顶、几何、渲染、导航、连通性、切季路灯）
npm test
```

推送到 `main` 分支后，GitHub Actions 会自动运行回归测试并部署至 GitHub Pages；推送 `v*` 标签会自动打包单文件 HTML 与离线 ZIP 到 Releases。详细测试数据见 [验收结果与性能测量](docs/验收与测量.md)。

## 许可协议

- 本项目源码与构建脚本采用 [MIT License](LICENSE)。
- 地图数据 © OpenStreetMap 贡献者，采用 ODbL 1.0；其余第三方库与植物网格许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。
