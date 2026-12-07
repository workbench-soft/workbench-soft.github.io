import type { Lang } from '../i18n/locales';

type RunnerText = { title: string; detail: string; restriction: string; link: string };

export const runnerText: Record<Lang, RunnerText> = {
  en: {
    title: 'Add a build runner on a new computer',
    detail: 'Set up a Windows or Mac computer with one command and GitHub sign-in.',
    restriction:
      'Only active Workbench Soft organization members can register a runner. The owner must enable enrollment first.',
    link: 'Runner setup guide',
  },
  ru: {
    title: 'Подключите новый компьютер как CI-раннер',
    detail: 'Настройте Windows или Mac одной командой и войдите через GitHub.',
    restriction:
      'Зарегистрировать раннер могут только действующие участники организации Workbench Soft. Сначала владелец должен включить регистрацию.',
    link: 'Инструкция по подключению',
  },
  de: {
    title: 'Build-Runner auf einem neuen Computer einrichten',
    detail: 'Windows oder Mac mit einem Befehl und GitHub-Anmeldung einrichten.',
    restriction:
      'Nur aktive Mitglieder der Organisation Workbench Soft können Runner registrieren. Zuerst muss der Inhaber die Registrierung aktivieren.',
    link: 'Anleitung zur Einrichtung',
  },
  fr: {
    title: 'Installer un runner CI sur un nouvel ordinateur',
    detail: 'Configurez Windows ou Mac avec une commande et une connexion GitHub.',
    restriction:
      'Seuls les membres actifs de l’organisation Workbench Soft peuvent enregistrer un runner. Le propriétaire doit d’abord activer l’inscription.',
    link: 'Guide d’installation',
  },
  es: {
    title: 'Configura un runner de CI en otro ordenador',
    detail: 'Prepara Windows o Mac con un comando e inicia sesión en GitHub.',
    restriction:
      'Solo los miembros activos de la organización Workbench Soft pueden registrar runners. El propietario debe habilitar antes el registro.',
    link: 'Guía de instalación',
  },
  zh: {
    title: '在新电脑上设置 CI 运行器',
    detail: '使用一条命令和 GitHub 登录，在 Windows 或 Mac 上完成设置。',
    restriction: '只有 Workbench Soft 组织的有效成员才能注册运行器。组织所有者须先启用注册服务。',
    link: '查看设置指南',
  },
  ja: {
    title: '新しいパソコンに CI ランナーを追加',
    detail: 'Windows または Mac をコマンド1つと GitHub ログインで設定できます。',
    restriction:
      'ランナーを登録できるのは Workbench Soft 組織の有効なメンバーだけです。事前にオーナーが登録を有効にする必要があります。',
    link: '設定ガイドを見る',
  },
  ko: {
    title: '새 컴퓨터에 CI 러너 추가',
    detail: '명령어 하나와 GitHub 로그인으로 Windows 또는 Mac을 설정하세요.',
    restriction:
      'Workbench Soft 조직의 활성 멤버만 러너를 등록할 수 있습니다. 먼저 조직 소유자가 등록을 활성화해야 합니다.',
    link: '설정 안내 보기',
  },
  nb: {
    title: 'Sett opp en CI-runner på en ny datamaskin',
    detail: 'Konfigurer Windows eller Mac med én kommando og GitHub-pålogging.',
    restriction:
      'Bare aktive medlemmer av Workbench Soft-organisasjonen kan registrere en runner. Eieren må først aktivere registrering.',
    link: 'Veiledning for oppsett',
  },
};
