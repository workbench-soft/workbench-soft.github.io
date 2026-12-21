---
layout: ../../../layouts/Guide.astro
title: Workbench Soft 设计系统
description: 为 Web、Android、iOS、电视和桌面提供统一的规则、令牌和组件。
---

[文档](/zh/docs/) · [应用目录](/apps/)

Workbench Soft 应用共用一套规则，统一间距、排版、颜色、触控目标和组件行为。

[浏览设计目录](/zh/docs/design-system/catalog/)

## 系统组成

- **规则。** 独立控件至少相隔 8 px。触控目标为 44 px，Android 上为 48 dp。界面须显示键盘焦点，满足 WCAG 2.2 AA 对比度，并能适应长译文和大字体。
- **令牌。** [DTCG 2025.10 格式](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) 分为基础值、语义角色和组件值。
- **主题。** 产品可将自己的配色映射到通用颜色角色。Lumiere Player 使用 `lumiereDark`，在近黑背景上使用金色。各主题接受相同的对比度检查。
- **选择指南。** 指南解释如何选用组件、容器、令牌和尺寸。关联较弱的元素间距更大。必须先作出决定才能继续时，使用模态对话框。
- **生成工具。** 工具生成 CSS 变量、TypeScript 常量、使用 dp 和 sp 的 Android 资源以及 Kotlin 和 Swift 常量。生成文件记录源版本和校验和。

生成工具现已为公开目录生成带版本的快照，其中包括令牌值、无障碍指南、各变体在不同平台上的支持状态，以及已发布的 React API。

## 应用如何接入

1. 将规则、指南和所需文件同步到 `design/vendor/wbs/`。
2. 在 Web 根部引入 CSS 并用 `data-wbs-theme` 选择主题。Android 接入资源和 Kotlin，iOS 使用 Swift 和动态字体。
3. 构建时离线对照清单检查文件。手动改动、缺少文件或多出的本地令牌都会导致构建失败。 第二项检查会在文件新增原始颜色（例如十六进制代码）而不是颜色角色时失败；旧文件中的原始颜色只能减少。 数据颜色和品牌图形（例如每种文件类型一种颜色或标志渐变）可以写明理由后列为例外。
4. 逐步迁移界面。先迁移数值相同的部分，再用前后截图核对可见变化。

## 更新与推广

修改规则或令牌时同步更新指南和本页。应用同步新版本并在发布前完成检查。Lumiere Player 在 Web、电视和 Android 上率先接入，之后推广到其他 Web 应用、原生应用、网站和工具。
