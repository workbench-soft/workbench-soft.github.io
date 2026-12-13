import type { LineageText } from '../custom-lineage-copy.ts';

/** Text for `custom-lineage-copy.ts` in every language except English. */
export const lineageLangs: Record<'ru' | 'de' | 'fr' | 'es' | 'zh' | 'ja' | 'ko' | 'nb', LineageText> = {
  ru: {
    open: 'Откройте файл приватного черновика этой миссии, чтобы начать новую версию',
    previous: 'Новая версия ревизии: {id}',
    earlier: 'Заменяет вашу прежнюю ревизию: {name}',
  },
  de: {
    open: 'Öffne die private Entwurfsdatei dieser Mission, um eine neue Version zu beginnen',
    previous: 'Neue Version von Revision: {id}',
    earlier: 'Ersetzt deine frühere Revision: {name}',
  },
  fr: {
    open: 'Ouvre le fichier de brouillon privé de cette mission pour commencer une nouvelle version',
    previous: 'Nouvelle version de la révision : {id}',
    earlier: 'Remplace ta révision précédente : {name}',
  },
  es: {
    open: 'Abre el archivo de borrador privado de esta misión para empezar una nueva versión',
    previous: 'Nueva versión de la revisión: {id}',
    earlier: 'Sustituye tu revisión anterior: {name}',
  },
  zh: {
    open: '打开此任务的私密草稿文件以开始新版本',
    previous: '修订版的新版本：{id}',
    earlier: '取代你之前的修订版：{name}',
  },
  ja: {
    open: '新しいバージョンを始めるには、このミッションの非公開下書きファイルを開いてください',
    previous: 'リビジョンの新しいバージョン: {id}',
    earlier: '以前のリビジョンを置き換えます: {name}',
  },
  ko: {
    open: '새 버전을 시작하려면 이 미션의 비공개 초안 파일을 여세요',
    previous: '리비전의 새 버전: {id}',
    earlier: '이전 리비전을 대체합니다: {name}',
  },
  nb: {
    open: 'Åpne den private utkastfilen for dette oppdraget for å starte en ny versjon',
    previous: 'Ny versjon av revisjon: {id}',
    earlier: 'Erstatter den tidligere revisjonen din: {name}',
  },
};
