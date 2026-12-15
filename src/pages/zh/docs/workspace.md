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

本地 Git 提交已使用共享 pre-commit hook，按各仓库固定的格式化工具版本和配置处理暂存文件。通过 GitHub API 或网页提交不会触发该 hook。

计划提供统一的 API 提交操作，在写入提交前格式化变更文件。同一触发机制还将运行适用的 lint 规则，仅应用获准的安全修复，然后再次格式化和检查。其他诊断交给编写代码的代理。不修改无关文件，也不在每次提交前执行全项目检查。

Main Checks 和 AutoHeal 仍为直接 API 或网页修改以及工具不可用的情况提供保障。完整 lint、测试和发布门槛保留在 main，不增加等待可选 PR CI 的步骤。本地格式化 hook 已存在；云端集成、限定文件范围的 lint 及所有客户端覆盖仍在实施中。
