---
layout: ../../../layouts/Guide.astro
title: "Songfactory — 目录与封面"
description: "试听本地版本，跟踪制作阶段，管理封面版本。"
---

## 试听

Song Catalog 优先使用配置的本地音频库，文件缺失时刷新索引。现有下载器可下载到标准目录，旧版用目录备用方案。服务和下载器须已配置。

## 制作

Ready、In work、Upscaled、Released 筛选歌曲；Released 表示已发布，不只是提交审核。独立标记跟踪节奏、封面、视频和歌词解释。

## 封面与标志

在歌曲/专辑 Art & Video 选择服务、模型、来源、参考图和修改提示，比较草稿与中间版本，可选放大后应用。发行使用批准的封面。可独立选择标志乐队，上传、预览并确认替换。标志作为字形参考，生成文字近似，不自动识别字体。

## 文本 AI

Catalog Settings 为支持的结构化任务选择 Claude Code（默认）、登录的 OpenAI Codex CLI 或 OpenRouter。OpenRouter 需服务端凭据并支持模型覆盖；Codex 需本地登录。浏览器记住选择，不静默切换。图像生成有独立设置。

## 账户

Settings → Google accounts 打开共享浏览器登录。刷新后选择关联账户与 Gemini/Flow。Disconnect 移除本地关联。账户不可用时显式生成停止，不更换身份。需要兼容认证服务，不自动关联账户。
