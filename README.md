# Silicon to Chip

一个交互式前端 3D 动画项目：从最上游的基础材料出发，逐步展示硅料提纯、晶圆制造、光刻、刻蚀、沉积、封装与测试，最终呈现一块芯片的完整诞生过程。

## 当前进度

- 已完成 React、TypeScript、Three.js 和 Cloudflare Sites 项目骨架；
- 已完成第一章“从原材料到硅片”的五阶段交互动画；
- 支持自动播放、进度拖动、章节跳转、键盘和触摸操作；
- 支持 `prefers-reduced-motion` 和无 WebGL 文字降级。

## 本地开发

```bash
npm ci
npm run dev
npm run build
npm test
```

需要 Node.js `>=22.13.0`。运行 `npm run dev` 后访问终端显示的本地地址。

## 项目文档

- [交互式芯片制造动画调研与实现方案](docs/interactive-chip-journey.md)
- [仓库贡献指南](AGENTS.md)
