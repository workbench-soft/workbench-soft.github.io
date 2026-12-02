---
layout: ../../../layouts/Guide.astro
title: "Workspace ツール — ローカル Paint と印刷"
description: "Windows でローカルエディター、試し刷り、一括印刷を使用。"
---

## ローカル Paint

設定済み Windows workspace を更新してルートの !Paint を生成するか `_run/paint.cmd` を実行。ループバックのみアクセス可能で、コンソールを閉じると停止します。`_run/paint.cmd --online` は公開版を開きます。プライベート AI は認証実行環境が必要、無料修復はブラウザーで動きます。[Paint ガイド](/ja/docs/paint/)参照。

## Print Mail

Print Test は試し刷りを送信・記録、Print Rest は記録済み試し刷りの残り部数を送信、Print All は試し刷りなしで当日の全注文を意図的に再印刷します。添付ごとに進捗と部数を管理します。送信は物理印刷完了を保証しません。再実行前、特に Print All はプリンターを確認してください。メールとプリンターの設定が必要です。
