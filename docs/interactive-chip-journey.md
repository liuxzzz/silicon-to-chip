# 交互式芯片制造动画调研与实现方案

> 调研日期：2026-07-27
>
> 目标：通过可回看、可操作的网页 3D 叙事，展示芯片从硅材料到封装测试的制造过程。

## 1. 方案结论

推荐采用“滚动驱动的 3D 主叙事 + 每章可操作的工艺剖面 + HTML 科普说明”，而不是单向播放的长视频。用户通过滚动控制全局进度，也可以使用章节导航、播放按钮和局部交互观察关键工艺。

建议技术栈：

- React、TypeScript 和 Vite 构建应用界面；
- Three.js、React Three Fiber 和 Drei 渲染与组织 3D 场景；
- GSAP ScrollTrigger 将滚动位置映射到动画时间轴；
- Blender 制作模型、机械动画和剖面形态，导出 GLB/glTF；
- KTX2 压缩纹理，Meshopt 或 Draco 压缩网格。

真实晶圆制造包含数百乃至数千个步骤，沉积、光刻、刻蚀、注入、清洗和检测会反复发生。成片应明确说明颜色、尺寸、时间和设备结构经过教育性简化，不能让观众误以为每种工艺只执行一次。

## 2. 叙事章节

| 章节 | 核心画面 | 主要交互 |
| --- | --- | --- |
| 1. 从硅到晶圆 | 硅材料提纯、单晶硅棒、切片与抛光 | 拖动切片，旋转观察晶格 |
| 2. 晶圆准备 | 清洗、氧化与薄膜沉积 | 切换剖面，查看材料层 |
| 3. 光刻 | 涂胶、掩模对准、曝光与显影 | 对准掩模，控制曝光进度 |
| 4. 图形形成 | 刻蚀、离子注入、去胶 | 对比前后状态，查看掺杂区域 |
| 5. 多层构建 | CMP、工艺循环与金属互连 | 加速重复过程，逐层拆解芯片 |
| 6. 晶圆检测 | 缺陷扫描、电性探针和良率分档 | 寻找缺陷，查看晶粒测试结果 |
| 7. 切割与封装 | 划片、贴片、键合、塑封 | 拆解封装，比较线焊与倒装 |
| 8. 最终测试 | 电压、温度、功能测试与出厂 | 运行测试并点亮最终设备 |

设计和版图可作为简短序章，芯片装入终端设备可作为尾声。三个视觉尺度——工厂、晶圆、晶体管剖面——应通过连续推镜或匹配剪辑切换，让同一块硅始终作为叙事主角。

## 3. 交互与技术架构

```text
滚动 / 按钮 / 触摸
        ↓
全局进度 progress: 0–1
        ↓
章节控制器
   ├── 相机、灯光与模型状态
   ├── Blender 动画和程序化材质
   ├── HTML 标题、标注与字幕
   └── 预加载、质量等级与分析事件
```

每章使用数据描述 `id`、进度区间、资产、相机关键帧、标注和交互点。ScrollTrigger 只更新标准化进度；渲染循环在 `useFrame` 中读取进度并直接更新 Three.js 对象，避免每帧触发 React 状态更新。

机械臂、切片机等固定动作使用 Blender 动画和 Three.js `AnimationMixer`。沉积、曝光、刻蚀、注入与 CMP 更适合使用 Shader、裁剪面、实例化粒子、形态键或前后模型渐变，不需要昂贵的真实物理模拟。科普内容使用 Canvas 外部的语义化 HTML，保证选择、搜索、键盘操作和屏幕阅读器可用。

## 4. 资产与性能策略

资产管线建议为：

```text
Blender 源文件 → GLB/glTF → 网格与纹理压缩 → glTF 校验 → 分章节发布
```

首版工程预算：

- 首屏 3D 资源控制在 5 MB 左右，只预取当前章和下一章；
- 单章压缩资源尽量不超过 10 MB；
- 优先将 draw call 控制在 200 左右，重复晶粒、离子和设备零件使用实例化；
- 桌面端以稳定 60 FPS 为目标，移动端至少保持 30 FPS；
- 根据设备性能调整像素比、阴影、粒子、抗锯齿和后处理；
- 章节离开后释放不再使用的纹理、材质、几何体和渲染目标；
- WebGL 不可用时提供静态剖面图和完整文字说明。

这些数值是初始预算，需要用真实模型在目标手机和桌面浏览器上持续校准。

## 5. 无障碍与内容准确性

- 尊重 `prefers-reduced-motion`，将连续推镜和视差替换为静态章节切换或淡入淡出；
- 所有拖拽交互同时提供按钮或键盘操作；
- 自动播放支持暂停，音效默认不承载唯一信息；
- 为标注、字幕和状态变化提供高对比度文本；
- 每章完成后由半导体专业人员审核术语、顺序和剖面结构；
- 明示动画中的比例、颜色、持续时间和粒子表现并非真实尺度。

## 6. 实施路线

1. **制作光刻纵向切片**：完成涂胶、对准、曝光、显影和刻蚀，验证时间轴、Shader、标注、移动端与减少动态效果模式。
2. **搭建章节引擎**：实现全局进度、章节导航、预加载、质量等级和八章灰盒场景。
3. **建设资产管线**：制定 Blender 命名、材质、动画片段、压缩和许可证检查规范。
4. **逐章提高质量**：先保证工艺连贯，再替换高精度设备、晶圆与封装模型。
5. **验收与优化**：进行专业内容评审、跨浏览器测试、性能测试和无障碍测试。

首个可交付版本不追求覆盖每个设备细节，而应证明用户能够控制进度、理解一次图形转移循环，并顺畅地从晶圆尺度进入晶体管剖面。

## 7. 测试重点

- 单元测试覆盖进度到章节、相机关键帧和标注状态的映射；
- 集成测试覆盖前进、后退、章节跳转和资源加载失败；
- 端到端测试覆盖键盘、触摸、减少动态效果和无 WebGL 降级；
- 使用固定视角截图检查关键工艺帧，防止材质或相机回归；
- 记录首屏资源体积、加载时间、FPS、draw call 和 GPU 内存。

## 8. 主要资料

- [ASML：How microchips are made](https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made)
- [ASML：Lithography principles](https://www.asml.com/en/technology/lithography-principles)
- [Samsung Semiconductor：Creating the wafer](https://semiconductor.samsung.com/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-1-what-is-a-wafer/)
- [Samsung Semiconductor：Electrical Die Sorting](https://semiconductor.samsung.com/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-8-eds-electrical-die-sorting-for-the-perfect-chips/)
- [Samsung Semiconductor：Packaging process](https://semiconductor.samsung.com/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-9-packaging-to-protect-the-chips-from-external-elements/)
- [Applied Materials：Materials deposition](https://www.appliedmaterials.com/us/en/semiconductor/products/create.html)
- [Applied Materials：Etch and CMP](https://www.appliedmaterials.com/us/en/semiconductor/products/shape.html)
- [Three.js：Loading 3D models](https://threejs.org/manual/en/loading-3d-models.html)
- [Three.js：Animation system](https://threejs.org/manual/en/animation-system.html)
- [React Three Fiber：Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- [GSAP：ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- [W3C：Animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions)
