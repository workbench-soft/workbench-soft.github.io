---
layout: ../../../layouts/Guide.astro
title: Workspace 도구 — 로컬 Paint 및 인쇄
description: Windows에서 로컬 편집기와 시험 인쇄 및 일괄 인쇄를 사용합니다.
---

## 로컬 Paint

설정된 Windows workspace에서 최신 변경을 받아 루트의 !Paint 바로가기를 생성하거나 `_run/paint.cmd`를 실행합니다. 루프백으로만 접근하며 콘솔을 닫으면 서버가 중지됩니다. `_run/paint.cmd --online`은 공개 편집기를 엽니다. 비공개 AI 채우기는 인증 실행 환경이 필요하고 무료 복원은 브라우저에서 실행합니다. [Paint 가이드](/ko/docs/paint/)를 참고하세요.

## Print Mail

Print Test는 시험 인쇄를 제출하고 기록합니다. Print Rest는 기록된 시험 인쇄의 남은 부수를 제출합니다. Print All은 시험 없이 오늘 주문 전체를 의도적으로 다시 인쇄합니다. 첨부 파일별 진행 상황 및 요청 부수를 기록합니다. 제출은 실제 인쇄 완료를 보장하지 않습니다. 특히 Print All을 반복하기 전 프린터를 확인합니다. 메일과 프린터 설정이 필요합니다.

## 커밋 품질: 포맷과 lint

공통 로컬 hook은 스테이징된 파일을 포맷한 다음 저장소에서 어댑터를
고정하고 lint 작업에 선언한 경우에만 범위가 제한된 lint를 실행합니다.
Python은 Ruff, 지원되는 JavaScript/TypeScript는 Oxlint, mise lint
작업에 명시적으로 나열된 shell 파일은 ShellCheck를 사용합니다.
markdownlint-cli2가 고정되어 해당 작업에 선언된 경우 스테이징된
`.md` 및 `.mdx` 파일도 검사합니다. 정확한 경로만 전달하고 lint 자동
수정은 적용하지 않으며 실행 시간도 제한합니다. web과 Markdown을 함께
변경하면 두 검사를 모두 실행합니다. 지원되지 않는 어댑터는 main
Checks에서 검사합니다.

신뢰할 수 있는 checkout 실행기는 승인된 shell을 가진 클라우드 에이전트가
정확한 경로에 동일한 포맷 및 lint 도구를 실행하도록 합니다. 신뢰할 수
있는 저장소 설정에서만 사용해야 합니다. 커넥터만 사용할 수 있는 세션은
로컬 도구를 실행할 수 없습니다.

GitHub API 또는 웹에서 만든 커밋은 여전히 로컬 hook을 실행하지 않습니다.
서버 측 API 커밋 작업은 아직 제공되지 않습니다. Main Checks와 AutoHeal은
직접 API/웹 수정, 지원되지 않는 어댑터 및 사용할 수 없는 도구에 대한
보호 장치로 남습니다. 전체 프로젝트 lint, 테스트 및 릴리스 조건은
main에 유지되며 모든 저장소 적용 범위와 AutoHeal 일치는 계속 배포
중입니다.
