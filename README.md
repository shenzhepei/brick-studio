# Brick Studio

<!-- repo-languages:start -->
English | [简体中文](README-zh-CN.md)
<!-- repo-languages:end -->

<!-- repo-badges:start -->
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.171-black?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Node](https://img.shields.io/badge/Node.js-24-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-10.33.2-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Codecov](https://img.shields.io/codecov/c/github/shenzhepei/brick-studio?style=flat-square)](https://codecov.io/gh/shenzhepei/brick-studio)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Sponsor](https://img.shields.io/badge/Sponsor-shenzhepei-EA4AAA?style=flat-square&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/shenzhepei)
<!-- repo-badges:end -->

A focused browser-based brick builder with grid-snapped placement, stacking, color editing, rotation, undo/redo, local saves, and JSON export. The editor uses React Three Fiber and Three.js and remains fully usable on desktop and mobile.

[Open the live editor](https://shenzhepei.github.io/brick-studio/)

![Brick Studio editor showing a colorful build on the 3D canvas](docs/preview.png)

## Features

- Searchable 2026-07 official LDraw catalog with 24,587 parts across basic, building, vehicle, Technic, minifigure, decorated, and general categories
- Version-pinned LDraw geometry loaded on demand from jsDelivr, with a compact local catalog and generated collision dimensions
- Expanded 28 × 28-stud build surface with eight color choices
- Grid-snapped placement and click-to-stack workflow
- Shape-accurate translucent placement preview with a visible Cancel action and Escape shortcut
- Stud-grid occupancy and support checks that reject overlap and unsupported floating placement while allowing connected overhangs
- Delete selected parts from the inspector or keyboard; supported parts settle onto the next valid surface when a base is removed
- Orbit, pan, zoom, transparent selection state, rotation, and layer controls
- Thirty-step undo history with redo
- Local browser save/restore and portable JSON export
- Responsive desktop and mobile editor layouts

## Development

Requires Node.js 24 and pnpm 10.33.2.

```bash
corepack enable
pnpm install
pnpm sync:ldraw
pnpm dev
```

Run production and test checks with:

```bash
pnpm build
pnpm test:coverage
```

## License

MIT © shenzhepei

The LDraw catalog and models are licensed separately under CC BY 2.0 and/or 4.0 as identified by the source library. See [Third-Party Notices](THIRD_PARTY_NOTICES.md).
