import type { Lang } from '../../../../src/i18n/locales.ts';

type DownloadText = {
  title: string;
  missing: string;
  unavailable: string;
  retry: string;
  back: string;
  actions: string;
};

export const downloadText: Record<Lang, DownloadText> = {
  en: {
    title: 'Download unavailable',
    missing:
      'This release is missing the installation file. Nothing has been downloaded. Try again later or choose another app.',
    unavailable:
      'We could not retrieve the release file. Check your connection and try again. If it still fails, try again later.',
    retry: 'Try download again',
    back: 'Back to apps',
    actions: 'Download recovery',
  },
  ru: {
    title: 'Скачивание недоступно',
    missing:
      'В этом релизе нет установочного файла. Ничего не скачано. Попробуйте позже или выберите другое приложение.',
    unavailable:
      'Не удалось получить файл релиза. Проверьте соединение и повторите попытку. Если ошибка останется, попробуйте позже.',
    retry: 'Скачать ещё раз',
    back: 'К приложениям',
    actions: 'Восстановление скачивания',
  },
  de: {
    title: 'Download nicht verfügbar',
    missing:
      'In dieser Version fehlt die Installationsdatei. Es wurde nichts heruntergeladen. Versuchen Sie es später oder wählen Sie eine andere App.',
    unavailable:
      'Die Datei konnte nicht abgerufen werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut, gegebenenfalls später.',
    retry: 'Download erneut versuchen',
    back: 'Zurück zu den Apps',
    actions: 'Download wiederholen',
  },
  fr: {
    title: 'Téléchargement indisponible',
    missing:
      'Le fichier d’installation manque dans cette version. Aucun fichier n’a été téléchargé. Réessayez plus tard ou choisissez une autre application.',
    unavailable:
      'Impossible de récupérer le fichier. Vérifiez votre connexion et réessayez. Si le problème persiste, réessayez plus tard.',
    retry: 'Réessayer le téléchargement',
    back: 'Retour aux applications',
    actions: 'Reprendre le téléchargement',
  },
  es: {
    title: 'Descarga no disponible',
    missing:
      'Falta el archivo de instalación de esta versión. No se ha descargado nada. Inténtalo más tarde o elige otra aplicación.',
    unavailable:
      'No se pudo obtener el archivo. Comprueba tu conexión y vuelve a intentarlo. Si el problema continúa, inténtalo más tarde.',
    retry: 'Reintentar la descarga',
    back: 'Volver a las aplicaciones',
    actions: 'Recuperar la descarga',
  },
  zh: {
    title: '暂时无法下载',
    missing: '此版本缺少安装文件，尚未下载任何内容。请稍后重试或选择其他应用。',
    unavailable: '无法获取版本文件。请检查网络连接后重试。如果仍然失败，请稍后再试。',
    retry: '重新下载',
    back: '返回应用列表',
    actions: '恢复下载',
  },
  ja: {
    title: 'ダウンロードできません',
    missing:
      'このリリースにはインストール ファイルがありません。何もダウンロードされていません。後でもう一度試すか、別のアプリを選んでください。',
    unavailable:
      'ファイルを取得できませんでした。接続を確認して再試行してください。解決しない場合は、しばらくしてから再試行してください。',
    retry: 'ダウンロードを再試行',
    back: 'アプリ一覧に戻る',
    actions: 'ダウンロードの復旧',
  },
  ko: {
    title: '다운로드할 수 없습니다',
    missing:
      '이 릴리스에 설치 파일이 없습니다. 아무것도 다운로드되지 않았습니다. 나중에 다시 시도하거나 다른 앱을 선택하세요.',
    unavailable: '파일을 가져오지 못했습니다. 연결을 확인하고 다시 시도하세요. 계속 실패하면 나중에 다시 시도하세요.',
    retry: '다운로드 다시 시도',
    back: '앱 목록으로 돌아가기',
    actions: '다운로드 복구',
  },
  nb: {
    title: 'Nedlasting utilgjengelig',
    missing:
      'Denne utgivelsen mangler installasjonsfilen. Ingenting er lastet ned. Prøv igjen senere eller velg en annen app.',
    unavailable:
      'Kunne ikke hente filen. Sjekk tilkoblingen og prøv igjen. Hvis problemet vedvarer, prøv igjen senere.',
    retry: 'Prøv nedlastingen igjen',
    back: 'Tilbake til appene',
    actions: 'Gjenoppta nedlasting',
  },
};
