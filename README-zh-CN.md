# Brick Studio

<!-- repo-languages:start -->
[English](README.md) | 简体中文
<!-- repo-languages:end -->

<!-- repo-badges:start -->
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![pnpm 10.33.2](https://img.shields.io/badge/pnpm-10.33.2-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io)
[![React 18.3.1](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Three.js 0.171.0](https://img.shields.io/badge/Three.js-0.171.0-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Vite 6.0.5](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript 5.7.2](https://img.shields.io/badge/TypeScript-5.7.2-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Sass 1.83.0](https://img.shields.io/badge/Sass-1.83.0-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com)
[![Test Coverage](https://img.shields.io/codecov/c/github/shenzhepei/brick-studio?style=flat-square&logo=codecov)](https://codecov.io/gh/shenzhepei/brick-studio)
[![License](https://img.shields.io/github/license/shenzhepei/brick-studio?style=flat-square)](https://github.com/shenzhepei/brick-studio/blob/HEAD/LICENSE)
[![Sponsor](https://img.shields.io/github/sponsors/shenzhepei?style=flat-square&logo=githubsponsors&label=Sponsor)](https://github.com/sponsors/shenzhepei)
<!-- repo-badges:end -->

一个专注于浏览器体验的在线积木拼搭工具，支持网格吸附、堆叠、颜色编辑、旋转、撤销重做、本地保存和 JSON 导出。编辑器基于 React Three Fiber 与 Three.js，并完整适配桌面和移动端。

[打开在线编辑器](https://shenzhepei.github.io/brick-studio/)

![Brick Studio 编辑器在三维画布中展示彩色积木作品](docs/preview.png)

## 功能

- 可搜索的 2026-07 官方 LDraw 目录，包含 24,587 个零件，覆盖基础、建筑、车辆、机械、人仔、印刷装饰与其他分类
- 通过 jsDelivr 按需加载固定版本的 LDraw 几何模型，本地仅保存轻量目录与生成的碰撞尺寸
- 扩展至 28 × 28 凸点的拼搭地面与 8 种颜色
- 网格吸附放置与点击积木向上堆叠
- 与真实零件形状一致的半透明放置预览，并支持可见的取消按钮和 Esc 快捷键
- 凸点晶格占位与支撑检测：拒绝覆盖和无支撑悬空放置，同时允许有连接点的悬挑
- 可通过属性面板或键盘删除选中积木；底部支撑被删除后，上方积木会落到下一个合法支撑面
- 环绕、平移、缩放、透明选中状态、旋转和层级控制
- 30 步撤销历史与重做
- 浏览器本地保存/恢复和可移植 JSON 导出
- 响应式桌面与移动端编辑器布局

## 本地开发

需要 Node.js 24 和 pnpm 10.33.2。

```bash
corepack enable
pnpm install
pnpm sync:ldraw
pnpm dev
```

运行生产构建与测试：

```bash
pnpm build
pnpm test:coverage
```

## 许可证

MIT © shenzhepei

LDraw 目录与模型按源零件库声明单独采用 CC BY 2.0 和/或 4.0 许可证，详见[第三方声明](THIRD_PARTY_NOTICES.md)。
