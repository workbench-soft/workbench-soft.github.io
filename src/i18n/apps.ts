import type { Lang } from './locales';

type AppCopy = {
  title: string;
  intro: string;
  get: string;
  choose: string;
  missing: string;
  availability: string;
  links: string;
  support: string;
  portfolio: string;
  breadcrumb: string;
};

export const appCopy: Record<Lang, AppCopy> = {
  en: {
    title: 'Apps by Workbench Soft',
    intro: 'Find an app for what you want to do, then choose the right link for your device.',
    get: 'Explore app and installation options',
    choose: 'Choose your platform',
    missing: 'No public installation link is listed yet.',
    availability:
      'Platform support and public availability can differ. Store availability varies by country and release status.',
    links: 'More official links',
    support: 'Ask about availability',
    portfolio: 'View the full studio portfolio',
    breadcrumb: 'Breadcrumb',
  },
  ru: {
    title: 'Приложения Workbench Soft',
    intro: 'Найдите приложение для своей задачи и выберите подходящую ссылку для устройства.',
    get: 'О приложении и установке',
    choose: 'Выберите платформу',
    missing: 'Публичная ссылка для установки пока не указана.',
    availability:
      'Поддержка платформы не всегда означает доступность для скачивания. Наличие в магазине зависит от страны и статуса релиза.',
    links: 'Другие официальные ссылки',
    support: 'Уточнить доступность',
    portfolio: 'Все проекты студии',
    breadcrumb: 'Навигационная цепочка',
  },
  de: {
    title: 'Apps von Workbench Soft',
    intro: 'Finden Sie die passende App und wählen Sie den richtigen Link für Ihr Gerät.',
    get: 'App und Installationsmöglichkeiten ansehen',
    choose: 'Plattform auswählen',
    missing: 'Noch kein öffentlicher Installationslink angegeben.',
    availability:
      'Plattformunterstützung und öffentliche Verfügbarkeit können abweichen. Die Verfügbarkeit im Store hängt von Land und Veröffentlichungsstatus ab.',
    links: 'Weitere offizielle Links',
    support: 'Verfügbarkeit erfragen',
    portfolio: 'Alle Projekte des Studios ansehen',
    breadcrumb: 'Seitennavigation',
  },
  fr: {
    title: 'Applications Workbench Soft',
    intro: 'Trouvez une application pour votre besoin, puis choisissez le lien adapté à votre appareil.',
    get: 'Découvrir l’application et son installation',
    choose: 'Choisissez votre plateforme',
    missing: 'Aucun lien public d’installation n’est encore indiqué.',
    availability:
      'La prise en charge d’une plateforme ne garantit pas la disponibilité publique. Les boutiques varient selon le pays et le statut de sortie.',
    links: 'Autres liens officiels',
    support: 'Demander la disponibilité',
    portfolio: 'Voir tous les projets du studio',
    breadcrumb: 'Fil d’Ariane',
  },
  es: {
    title: 'Aplicaciones de Workbench Soft',
    intro: 'Encuentra una aplicación para tu tarea y elige el enlace adecuado para tu dispositivo.',
    get: 'Ver la aplicación y cómo instalarla',
    choose: 'Elige tu plataforma',
    missing: 'Aún no se indica un enlace público de instalación.',
    availability:
      'La compatibilidad con una plataforma y su disponibilidad pública pueden diferir. Las tiendas varían según el país y el estado de lanzamiento.',
    links: 'Más enlaces oficiales',
    support: 'Consultar disponibilidad',
    portfolio: 'Ver todos los proyectos del estudio',
    breadcrumb: 'Ruta de navegación',
  },
  zh: {
    title: 'Workbench Soft 应用',
    intro: '找到满足需求的应用，再为您的设备选择合适的链接。',
    get: '查看应用和安装方式',
    choose: '选择您的平台',
    missing: '暂未列出公开的安装链接。',
    availability: '支持某个平台不一定代表已经公开发布。商店中的可用性取决于国家或地区及发布状态。',
    links: '其他官方链接',
    support: '咨询可用性',
    portfolio: '查看工作室的全部项目',
    breadcrumb: '位置导航',
  },
  ja: {
    title: 'Workbench Soft のアプリ',
    intro: '目的に合うアプリを見つけて、お使いの端末に適したリンクを選んでください。',
    get: 'アプリとインストール方法を見る',
    choose: 'プラットフォームを選ぶ',
    missing: '公開インストールリンクはまだ掲載されていません。',
    availability:
      '対応プラットフォームと公開状況は異なる場合があります。ストアでの提供状況は国やリリース状況によって異なります。',
    links: 'その他の公式リンク',
    support: '提供状況を問い合わせる',
    portfolio: 'スタジオの全プロジェクトを見る',
    breadcrumb: 'パンくずナビゲーション',
  },
  ko: {
    title: 'Workbench Soft 앱',
    intro: '원하는 작업에 맞는 앱을 찾고 기기에 적합한 링크를 선택하세요.',
    get: '앱 및 설치 방법 보기',
    choose: '플랫폼 선택',
    missing: '아직 공개 설치 링크가 등록되지 않았습니다.',
    availability:
      '플랫폼 지원과 공개 출시 여부는 다를 수 있습니다. 스토어 제공 여부는 국가와 출시 상태에 따라 달라집니다.',
    links: '추가 공식 링크',
    support: '제공 여부 문의',
    portfolio: '스튜디오의 모든 프로젝트 보기',
    breadcrumb: '현재 위치',
  },
  nb: {
    title: 'Apper fra Workbench Soft',
    intro: 'Finn en app for det du vil gjøre, og velg riktig lenke for enheten din.',
    get: 'Se appen og installasjonsmulighetene',
    choose: 'Velg plattform',
    missing: 'Ingen offentlig installasjonslenke er oppført ennå.',
    availability:
      'Plattformstøtte og offentlig tilgjengelighet kan være forskjellige. Tilgjengelighet i butikkene varierer med land og utgivelsesstatus.',
    links: 'Flere offisielle lenker',
    support: 'Spør om tilgjengelighet',
    portfolio: 'Se alle prosjektene til studioet',
    breadcrumb: 'Brødsmulesti',
  },
};
