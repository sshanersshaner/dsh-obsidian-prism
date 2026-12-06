# v1.1.1 — 波纹频率四挡

发布日期：2026-12-06。

## 更新功能

- 新增 **波纹频率** 四挡：**低 / 中 / 高 / 不限制**，默认 **中**。
- 低、中、高分别限制新波纹最小触发间隔为 **1.5 秒 / 1 秒 / 0.5 秒**；设置界面仅显示档位名称，不显示数值。
- 点击产生的波纹与快速移动拖尾共用触发间隔，完整／节能模式均适用；已有波纹继续平滑播放。
- **不限制** 沿用此前触发规则；输入框内部仍不激发背景波纹，关闭动效和系统“减少动态效果”仍优先。
- 四挡选择即时保存，旧配置补为中档，其余配色、动效与宠物偏好保持。

入口：**插件 → Prism 外观 → 波纹频率**。

## 安装与更新

下载本次 Release 的 ZIP，解压到固定目录，在 DSH 的 **插件 → 添加插件** 中选择包含 `package.json` 的 `prism-dsh` 文件夹。已有安装按插件管理器的移除／添加指引更新，保留安装所链接的目录，并完整重启 DSH 加载更新。浏览器展示偏好继续保存在原 localStorage key。

## 验证

工作区构建、生成 Client 语法、38 项检查及原宠物画集／算法对照通过；38 项中包含四挡限频、点击与移动共享间隔、精确边界、配置保存和中英文纯档位文案。独立源码和设置流程复核通过，用户反馈当前版本可以使用。发布副本不包含可选上游 checkout，对应 3 项源码对照会跳过。尚未完成跨设备性能、辅助技术及所有重叠弹层场景的实测，继续沿用此前预发布标记。

## 来源与许可

本项目根据 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 修改、适配为 DeepSeek Harness 外观插件；保留原像素宠物与相关动效。它是独立修改版，不是上游或 DSH 的官方发行。固定上游 commit 为 `f9294d6bb617ed45a1830b441ac5e1ca2795d6b7`，遵循 GPL-3.0-only，随包保留 LICENSE、NOTICE、THIRD_PARTY_NOTICES.md 与完整对应源码；改动见 MODIFICATIONS.md。

English: Adds Low / Medium / High / Unlimited ripple frequency with tier-only settings labels. Presses and movement trails share the selected cooldown in Full and Energy saving modes; existing appearance and companion preferences are preserved. Independent DSH adaptation of Obsidian Prism by RMvdesi, under GPL-3.0-only.
