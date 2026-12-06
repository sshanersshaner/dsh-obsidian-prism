# dsh-obsidian-prism

**这是根据 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 修改、适配而来的 DeepSeek Harness（DSH）外观插件。原项目与原像素宠物归属 RMvdesi 及上游贡献者；本项目是独立修改版，不是上游或 DSH 的官方版本。**

Prism is an independent DeepSeek Harness appearance bundle derived from [Obsidian Prism by RMvdesi](https://github.com/RMvdesi/obsidian-prism), pinned to commit `f9294d6bb617ed45a1830b441ac5e1ca2795d6b7`. It adapts the visual materials, motion and pixel companion interactions for DSH, under GPL-3.0-only.

Repository: `dsh-obsidian-prism`; installable package: `dsh-prism-skin@1.1.1`.

## v1.1.1 更新简介 / What's new

新增 **波纹频率：低 / 中 / 高 / 不限制**，默认中。低、中、高分别对应新波纹最小触发间隔 1.5 秒、1 秒、0.5 秒；设置界面只显示档位名称。点击波纹和快速移动拖尾共用限频，完整／节能模式均适用；不限制沿用原触发规则，已有波纹继续平滑播放，旧配色、动效和宠物选项保持。入口：**插件 → Prism 外观 → 波纹频率**。

Adds Low / Medium / High / Unlimited ripple frequency, defaulting to Medium. Press waves and movement trails share the selected minimum trigger interval in both effects modes; settings show tier names only. Existing appearance and companion preferences are preserved. See [release notes](docs/RELEASE-NOTES.md).

## Included settings

Open **Plugins → Prism appearance** to change settings. Changes apply immediately in this browser. The **Enable Prism** checkbox turns the visual skin on or off; turning it off restores the underlying theme while leaving this settings page available; **Restore defaults** resets the display preferences. To unload the Client and remove its slots, switch the bundle off in Plugins.

中文：打开 **插件 → Prism 外观** 调整外观。设置即时生效，只保存在当前浏览器。取消“启用 Prism”会恢复底层主题，配置入口仍保留；“恢复默认”重置展示偏好。要卸载运行中的样式、舞台和插槽，在插件页关闭本 bundle。

## Install / 安装

Download the ZIP from this repository's Releases page and extract it into a fixed directory. In DSH, choose **Plugins → Add plugin**, then select the extracted `prism-dsh` directory containing `package.json`. Keep that directory in place while it is linked, and restart DSH to load a changed Client.

中文：从 Releases 下载 ZIP，解压到固定位置；在 DSH 中选择 **插件 → 添加插件**，选择解压后包含 `package.json` 的 `prism-dsh` 文件夹。保留该目录，更新后完整重启 DSH。也可直接克隆本仓库，并选择仓库根目录安装。

Build from source with Node.js **22.18.0 or newer**: run `npm run build`, `npm test`, and optionally `node scripts/build.mjs --check` to detect stale generated Client code. The build and checks use Node's standard library and require no npm dependency installation.

- Effects mode: Full (default) or Energy saving. Full restores original glyph waves, horizon glow, near-field lighting around the input card, pointer effects and richer materials; Energy saving reduces ambient drawing, omits the glow and animated rim, and lowers companion canvas resolution while preserving interactions and throw physics.
- Dark palette: Obsidian or Warm.
- Light palette: Crystal or Alabaster.
- Accent: Follow palette, Cobalt, Iris, Amber, or Monochrome.
- Corners: Sharp, Balanced, or Soft.
- Motion: Off, Subtle, Standard, or Ultra.
- Companions: Off, Crab and cat, Mini crabs, Four companions, or Four companions and mini crabs.
- Background ripples: optional glyph and glow layers across the main conversation background. Pointer movement and presses outside the input card disturb the waves; the opaque input card covers the background and its rectangle is excluded from wave input.
- Ripple frequency: Low, Medium (default), High, or Unlimited. Press waves and movement trails share the selected trigger limit in both rendering modes; Unlimited keeps the original triggering behavior. Settings show tier names only.

The bundle keeps DSH's light/dark preference and stores display preferences in this browser's `localStorage` under `dsh-prism:appearance:v1`. It does not store account, session, message, or profile data. Companion controls include click, pet, donut, coffee, drag, stack, and keyboard actions shown in the settings help.

The layout correction carried forward from 1.1.0 follows the reference layout: the colored outline surrounds the real input card, companions stand at its top edge, and glyph waves fill the main conversation background outside the opaque card. It replaces the earlier 120px roof that incorrectly combined the background, rim and crystal bar. The upstream model/effort crystal bar is not a composer effect and is no longer mounted here.

The skin targets the current DSH 0.2.2-rc.5 semantic UI attributes for composer, header, menus, sidebar, and code cards. Static checks and source-level checks are included with the bundle. Live visual rendering, pointer behavior, accessibility, performance, and narrow-window behavior require verification in the running application.

## Verification and recovery

Version 1.1.0 adds Full / Energy saving mode without changing the preference storage key. Existing palette, motion and companion choices are preserved; settings from 1.0.1 default to Full when the new field is absent. Both modes respect Motion Off and the system reduced-motion preference, so these settings suppress throws and ambient animation.

The included companion-layer correction raises the companion roof from z-index 8 to 20 while keeping blank space pointer-transparent. Build, Client syntax, 38 local checks (including ripple frequency) and the original artwork/algorithm comparison passed on 2026-12-06. Three checks compare against an optional upstream checkout and are skipped when that checkout is absent; the remaining checks can run from this repository alone.

Known verification limit: the latest companion hit-target correction has not been verified in the running UI. Restart DSH after updating and check companion interactions, input/send controls and popovers overlapping companions in both rendering modes. Static layer checks do not prove actual browser hit-testing or popover stacking. See [the motion notes](docs/MOTION-ADAPTATION.md) for implementation and rendering limits.

中文使用与停用：

- 打开 **插件 → Prism 外观** 的详情页，首先用 **效果模式 → 完整 / 节能** 切换。完整保留原版字形涟漪、辉光、输入卡片近场边缘光、指针效果及材质；节能降低绘制开销并省去辉光和动态边缘光，保留宠物互动和松手惯性。动效强度仍可独立选轻微/标准/强烈；若选关闭或系统开启“减少动态效果”，惯性与环境动效会停止。
- 本次布局纠正：彩框围绕真实输入框，宠物站在卡片上沿，字形波纹铺主会话背景并排除输入框内的指针扰动；不再把三者合并成120px屋顶，也不把原模型/effort晶体条当作输入框效果。本次1.1.1保留该布局，更新后需完整重启应用加载；用户已反馈当前版本可以使用，源码检查仍不能代替所有设备和场景的验收。
- 深浅配色、圆角、宠物阵容和背景涟漪都在此页修改；明暗模式继续由 DSH 控制。旧版选项会保留，新模式默认完整。
- **波纹频率** 可选 **低 / 中 / 高 / 不限制**，默认中；点击波纹和快速移动拖尾共用限频，完整/节能均生效。设置只显示档位名称，选择后即时保存；不限制沿用原触发规则。
- 宠物：点击轻戳、按住抚摸、右键喂甜甜圈、Alt+点击给咖啡；拖动中直接松手会按方向与速度惯性抛出，停住再松手可放下或叠放。聚焦后可用 Enter/空格、P、F、C、方向键、S、Escape；完整含义见配置页“宠物操作”。迷你蟹操作以自身提示为准。
- 只想恢复原外观：取消 **启用 Prism**；要重置选项：点击 **恢复默认**。前者保留当前选项，后者重置展示偏好。
- 要完全停用运行中的插件：在插件管理页关闭本 bundle，按管理器提示刷新或重启。需要移除时使用插件管理页的移除操作；取消“启用 Prism”不会卸载 bundle，移除也不会主动删除浏览器中的展示偏好。
- 若出现遮挡、动作异常或卡顿，可先关闭背景涟漪/像素伙伴，或取消“启用 Prism”恢复底层主题。工作区目录是当前安装的链接来源，使用期间请保留；修改源码后需重新构建并按插件管理器指引更新现有页面。

For recovery, disable the bundle through DSH's plugin manager. To replace an installed copy, follow the manager's remove/add guidance, select the intended extracted package directory, and restart DSH. Retain any known-good package separately before an update; an older version is not included in this release. Browser display preferences remain separate from the package files.

The ambient renderer's original 2D fallback handles unavailable WebGL. A device that creates a WebGL context but then fails shader compilation/linking can leave the glyph or glow layer unavailable on the same canvas; switching to Energy saving recreates the glyph canvas in 2D and omits the glow. The composer rim uses Canvas2D and does not mount crystal optics.

当前尚未实测：明暗实际观感、窄窗/长会话遮挡、拖拽/触摸、键盘与屏幕阅读器、系统减少动态效果、真实帧率和资源释放。以上操作说明来自实现与源码审查，不代表逐项完成真实设备验收。

## License and attribution

This bundle is distributed under GPL-3.0-only. The upstream license, notice, and third-party notices are included verbatim. See [MODIFICATIONS.md](MODIFICATIONS.md) for the source commit and adaptation scope. Prism is independent and is not an official DSH or Obsidian Prism release.
