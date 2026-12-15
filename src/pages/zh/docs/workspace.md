---
layout: ../../../layouts/Guide.astro
title: Workspace 工具 — 本地 Paint 与打印
description: Windows 本地编辑器、试印与批量打印。
---

## 本地 Paint

配置好的 Windows 工作区拉取更新生成根目录 !Paint，或运行 `_run/paint.cmd`。仅回环地址访问，关闭启动控制台停止服务。`_run/paint.cmd --online` 打开托管编辑器。私有 AI 填充需要认证运行器，免费修复在浏览器工作。参阅[Paint 指南](/zh/docs/paint/)。

## Print Mail

Print Test 提交并记录试印；Print Rest 提交已记录试印的剩余份数；Print All 有意不经试印重新打印今日全部订单。按附件记录进度及份数。提交任务不证明物理打印完成。重复前检查打印机，尤其 Print All。需要配置邮件及打印机。

## 提交质量：格式化与 lint

共享本地 hook 会先格式化暂存文件，然后仅在仓库固定相应适配器并在
lint 任务中声明时运行范围受限的 lint：Python 使用 Ruff，符合条件的
JavaScript/TypeScript 使用 Oxlint，mise lint 任务明确列出的 shell
文件使用 ShellCheck；若 markdownlint-cli2 已固定并在该任务中声明，
则检查暂存的 `.md` 和 `.mdx` 文件。检查只传入精确路径，不应用
lint 自动修复，并设置执行时限。web 与 Markdown 同时变更时会运行
两项适用检查。尚不支持的适配器仍由 main Checks 检查。

可信 checkout 执行器允许拥有授权 shell 的云端代理对精确路径运行
相同的格式化和 lint 工具。只能在可信的仓库配置下使用。仅有连接器
权限的会话无法执行本地工具。

通过 GitHub API 或网页创建的提交仍会绕过本地 hook。目前尚无服务端
API 提交操作。Main Checks 和 AutoHeal 仍负责保护直接 API/网页修改、
不支持的适配器以及不可用的工具。完整项目 lint、测试和发布门槛仍
保留在 main；所有仓库的覆盖和 AutoHeal 一致性仍在逐步部署。
