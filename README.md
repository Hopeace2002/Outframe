<p align="right"><a href="README.en.md">English</a></p>

# 破框 · Photo Breakout（二次开发版）

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **致谢上游项目**：本项目基于 [holynova/photo-breakout](https://github.com/holynova/photo-breakout) 二次开发，原作者为 GitHub [holynova](https://github.com/holynova)（版权声明名 `holy_nova`）。上游项目采用 MIT License，本仓库保留了原版权声明和许可文本（见 [LICENSE](LICENSE)）。
>
> 本仓库不是原作者的官方版本。原项目及其在线体验请见：
> - GitHub：[holynova/photo-breakout](https://github.com/holynova/photo-breakout)
> - 上游在线体验：[xiaosang.cc/photo-breakout](https://xiaosang.cc/photo-breakout/)
>
> 如果喜欢这个工具，欢迎同时给上游项目点一个 Star。

一个在浏览器本地完成人像 / 宠物抠像、网格排版、背景处理、标题装饰和图片导出的工具。照片不上传服务器，历史保存在当前浏览器。

![当前工作台](assets/readme/current-workbench.png)

## 功能

- **本地自动抠像**：人物使用 Google MediaPipe SelfieMulticlass；宠物 / 动物先用 DeepLab-V3 定位，再用 MagicTouch 精修边缘；支持「人物 / 宠物 / 人物+宠物」切换。
- **网格排版**：横格、竖格各 1–12 格；线宽 0.3–4；外框内缩 1–18；外框留白默认关闭，可开启并设置外框颜色与底部留白。
- **12 套内置模板 + 自定义预设**：经典 3×3、竖条 4×1、2×2 方格、密格 6×4、极简黑线、立体阴影、虚化背景、透明贴纸、拍立得、杂志封面、胶片黑框、极简细线；可将当前参数保存为自定义预设。
- **线条与主体效果**：线条颜色、透明度、实线 / 虚线 / 双线；主体阴影、描边、发光。
- **背景处理**：原图、虚化（强度可调）、纯色（颜色可选）、透明背景。
- **标题装饰**：添加单行标题或贴纸文字（最多 40 字符），支持颜色、顶部 / 底部位置、大小调节；文字过长会自动缩放，并根据文字深浅自动添加反差描边；标题会随导出保存。
- **画笔修整**：保留 / 擦除 / 撤销笔画；支持方向键 + 空格进行键盘修整。
- **多图导入与历史**：一次导入多张，支持拖拽与剪贴板粘贴；历史记录保存在当前浏览器（IndexedDB），可切换、移除并撤销移除。
- **三种对比方式**：原图对比；左右对比（拖动分隔线，左侧原图、右侧效果）；并排对比（弹窗左侧完整原图、右侧完整成品）。
- **导出**：PNG / JPG / WebP；长边 1200 / 1800 / 2400 px（按原图重新渲染，不超过原图尺寸）；支持原始比例与 1:1、3:4、4:5、9:16、4:3、16:9 居中裁切；JPG 遇透明背景自动填白。
- **界面**：中 / 英文切换、响应式移动端布局、三步教程、分享卡片与二维码。

## 截图

| 模板与装饰 | 并排对比 |
| --- | --- |
| ![拍立得模板与样式面板](assets/readme/current-templates.png) | ![左侧原图与右侧处理后的并排对比](assets/readme/current-side-by-side.png) |

## 本分支相对上游的增强

本分支在上游 v1.6.2 的代码基础上继续扩展，主要新增：

- 12 套风格模板与自定义预设、外框颜色 / 底部留白设置
- 线条颜色 / 透明度 / 实线 / 虚线 / 双线，以及主体阴影 / 描边 / 发光
- 背景虚化 / 纯色 / 透明模式，透明贴纸导出
- 标题 / 贴纸文字装饰
- 宠物识别（DeepLab-V3 + MagicTouch 精修）与「人物+宠物」模式
- 导出格式、分辨率、画面比例选择，以及拖拽 / 粘贴导入
- 原图左右对比与「原图 vs 处理后」并排对比
- 附带 10 张自由许可测试图（见 [test-images/README.md](test-images/README.md)）

## 本地运行

需要 Node.js 20+ 与 npm。Windows 可直接双击根目录的 [start-local.cmd](start-local.cmd) 一键启动（自动安装依赖、构建并打开 http://127.0.0.1:8787/）；或手动执行：

```bash
npm ci
npm run dev
```

常用命令：

```bash
npm run build        # 构建到 dist/
npm run check        # 语法检查 + 构建
npm run deploy:check # 构建并执行 Wrangler 部署预检
```

## 部署

### Cloudflare Workers（项目默认配置）

[wrangler.jsonc](wrangler.jsonc) 已配置为发布 `./dist` 的 Workers Assets 站点：

```bash
npx wrangler login
npm run deploy:check
npx wrangler deploy
```

> 当前 [wrangler.jsonc](wrangler.jsonc) 中 `workers_dev` 为 `false` 且没有配置 `routes`，直接部署后没有可访问入口。请按需选择一种：
>
> 1. 临时使用 Workers 子域名：在配置中加入 `"workers_dev": true`，部署后访问 `https://<项目名>.<你的子域>.workers.dev`；
> 2. 绑定自定义域名：

```jsonc
"routes": [
  { "pattern": "photo.example.com", "custom_domain": true }
]
```

### 其他静态托管

`npm run build` 生成的 `dist/` 就是完整站点，可部署到 GitHub Pages、Netlify、Vercel、Cloudflare Pages 或自有服务器。注意：

- 必须通过 HTTPS 访问（MediaPipe WASM 需要安全上下文），不要在普通 HTTP 域名下或直接用 `file://` 打开；
- 服务器需正确返回 `text/javascript`（`.mjs`）和 `application/wasm`（`.wasm`）的 MIME 类型；
- `dist/` 已被 `.gitignore` 忽略，发布前需要自行构建或配置 CI；
- 所有资源路径都是相对路径，可部署在域名根目录或子路径下。

## 部署前需要修改的上游配置

当前仓库保留了一些来自上游的个人化配置；发布到自己的域名 / 仓库前建议修改：

- [public/index.html](public/index.html) 中的 `canonical` 仍指向 `https://xiaosang.cc/photo-breakout/`；
- [public/index.html](public/index.html) 中的 Umami 统计脚本（`cloud.umami.is`）和 `data-website-id` 属于上游站点，请替换或移除；
- [assets/qr.png](assets/qr.png) 是上游分享二维码，构建时会复制为 `share-qr.png`，[src/share.js](src/share.js) 也使用 `canonical` 作为分享链接，请按自己的域名重新生成或替换；
- [wrangler.jsonc](wrangler.jsonc) 的 `name`、`routes` 按自己的 Cloudflare 配置调整。

修改 `public/` 或 `assets/` 后记得重新执行 `npm run build`。如果不修改这些配置直接部署，页面访问统计和分享二维码仍会指向原作者站点。

## 隐私与性能

- 照片、蒙版和处理都在本机浏览器中完成，不上传服务器；编辑历史保存在当前浏览器的 IndexedDB 中，清除网站数据会移除历史。
- 首次打开自选照片时加载 MediaPipe 人像模型及运行库（约 16 MB，之后走浏览器缓存）；选择宠物识别时才会额外加载 DeepLab-V3（约 2.8 MB）和 MagicTouch（约 6.2 MB）模型。模型只在需要抠像时加载，不随页面加载。
- 当前代码保留了上游的 Umami 页面访问与分享行为统计脚本；部署自己的站点前请替换或移除。

## 技术栈与目录

- 零框架：原生 HTML / CSS / JavaScript；MediaPipe Tasks Vision（`@mediapipe/tasks-vision` 0.10.32）CPU 推理。
- 编辑预览工作图长边最大 1800 px，分割输入长边最大 512 px，宠物精修最长边可达 1024 px；导出时会从原始图片按目标尺寸重新合成。
- 模型：Google MediaPipe SelfieMulticlass、DeepLab-V3 与 MagicTouch 交互式分割，Apache 2.0，来源和标签信息见 [public/model/SOURCE.txt](public/model/SOURCE.txt)；MediaPipe 运行库同样为 Apache 2.0。

```
public/index.html            入口、教程与分享/对比对话框
src/app.js                   编辑器：网格、背景、装饰、画笔、历史、对比、导出
src/segment.js               人像 / 宠物 / 人物+宠物分割与 MagicTouch 精修
src/history.js               IndexedDB 本机历史
src/share.js                 分享卡片
src/download.js              下载
src/i18n.js                  中英文文案
src/style.css                基础样式
src/workbench.css            工作台布局与移动端适配
public/model/                自托管模型与授权说明
public/sample/               示例照片与教程图片
scripts/build.mjs            构建脚本（无打包器，复制到 dist/）
test-images/                 10 张测试图片及许可说明
assets/readme/               README 截图与上游素材
start-local.cmd              Windows 一键本地启动
```

## 测试图片

[test-images/](test-images/) 中包含 10 张来自 Wikimedia Commons 的自由许可测试图，覆盖单人、7 人合照、猫、狗和人物 + 狗，可用于验证人物 / 宠物 / 合照效果。每张图片的作者、许可协议和来源见 [test-images/README.md](test-images/README.md)；再次分发或商用前请遵守各自许可。

## 上游项目与致谢

- **原项目**：[holynova/photo-breakout](https://github.com/holynova/photo-breakout)
- **原作者**：[holynova](https://github.com/holynova)（版权声明名 `holy_nova`）
- **上游在线体验**：<https://xiaosang.cc/photo-breakout/>（原作者站点，非本仓库部署）
- **原项目许可**：MIT License，Copyright (c) 2026 holy_nova，详见 [LICENSE](LICENSE)
- **分割模型与运行库**：[Google AI Edge MediaPipe](https://github.com/google-ai-edge/mediapipe)，Apache License 2.0；模型来源与标签见 [public/model/SOURCE.txt](public/model/SOURCE.txt)
- **测试图片**：Wikimedia Commons，作者与许可详见 [test-images/README.md](test-images/README.md)
- **示例照片与上游 README 素材**：来自原项目（原 README 注明示例截图的测试照片由 ImageGen 生成）；仓库 `assets/readme/` 中仍保留的部分上游截图 / 素材版权归原作者所有。

本仓库是社区二次开发版本，继续以 MIT License 发布；再次分发时请保留 [LICENSE](LICENSE) 中的原作者版权声明，并注明上游项目来源。
