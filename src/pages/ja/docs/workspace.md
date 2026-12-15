---
layout: ../../../layouts/Guide.astro
title: Workspace ツール — ローカル Paint と印刷
description: Windows でローカルエディター、試し刷り、一括印刷を使用。
---

## ローカル Paint

設定済み Windows workspace を更新してルートの !Paint を生成するか `_run/paint.cmd` を実行。ループバックのみアクセス可能で、コンソールを閉じると停止します。`_run/paint.cmd --online` は公開版を開きます。プライベート AI は認証実行環境が必要、無料修復はブラウザーで動きます。[Paint ガイド](/ja/docs/paint/)参照。

## Print Mail

Print Test は試し刷りを送信・記録、Print Rest は記録済み試し刷りの残り部数を送信、Print All は試し刷りなしで当日の全注文を意図的に再印刷します。添付ごとに進捗と部数を管理します。送信は物理印刷完了を保証しません。再実行前、特に Print All はプリンターを確認してください。メールとプリンターの設定が必要です。

## コミット品質：フォーマットと lint

共通のローカル hook はステージ済みファイルを整形し、リポジトリで
アダプターが固定され lint タスクに宣言されている場合に限って対象を
絞った lint を実行します。Python は Ruff、対応する JavaScript/
TypeScript は Oxlint、mise の lint タスクに明示された shell ファイル
は ShellCheck、markdownlint-cli2 が固定され同タスクに記載されている
場合はステージ済み `.md` と `.mdx` を検査します。渡すのは正確な
パスのみで、lint の自動修正は行わず、実行時間にも上限を設けます。
web と Markdown を同時に変更した場合は両方の該当チェックを実行します。
未対応のアダプターは main Checks に残ります。

信頼できる checkout の実行ツールを使うと、許可された shell を持つ
クラウドエージェントは同じフォーマッターと lint ツールを正確なパス
に対して実行できます。信頼できるリポジトリ設定でのみ使用して
ください。コネクターのみのセッションではローカルツールを実行
できません。

GitHub API やウェブ経由のコミットでは、引き続きローカル hook は
実行されません。サーバー側の API コミット操作はまだありません。
Main Checks と AutoHeal は、直接の API/ウェブ編集、未対応の
アダプター、利用できないツールに対する安全網です。プロジェクト
全体の lint、テスト、リリース条件は main に残ります。全リポジトリ
の適用範囲と AutoHeal との整合は引き続き展開中です。
