import type { Catalog } from './types';

const fr: Catalog = {
  ui: {
    meta: {
      title: 'Workbench Soft : apps pour Android, le web, Windows et macOS',
      description:
        'Workbench Soft crée des apps pour Android, iPhone, le web, Windows et macOS. Chaque projet y figure avec ses fonctions, de Memories à Sky Altar.',
      org: 'Un studio logiciel qui crée des apps pour Android, iPhone, le web, Windows et macOS.',
    },
    notFound: {
      title: 'Page introuvable',
      home: 'Retour à l’accueil',
    },
    nav: {
      menu: 'Menu',
      services: 'Services',
      projects: 'Projets',
      process: 'Méthode',
      engineering: 'Ingénierie',
      contact: 'Contact',
      main: 'Menu principal',
      search: 'Recherche',
      searchLabel: 'Rechercher des projets et des fonctions',
      language: 'Langue',
      skip: 'Aller aux projets',
      games: 'Jeux',
      gamesPanel: 'À propos des jeux',
      tools: 'Outils',
      toolsPanel: 'Tous les outils',
      sites: 'Sites',
      clients: 'Nos clients',
    },
    tools: {
      title: 'Outils en ligne gratuits',
      intro: 'Des outils pratiques de Workbench Soft dans votre navigateur. Aucune installation nécessaire.',
      paintDescription:
        'Dessinez et retouchez vos images avec des pinceaux, des formes, des sélections, une baguette magique et un tampon de duplication à bords doux. Vos images restent sur votre appareil.',
      openPaint: 'Ouvrir Paint',
    },
    hero: {
      status: 'Ouvert aux projets clients',
      lines: ['Nous concevons,', 'créons et livrons', 'des logiciels.'],
      lead: 'Workbench Soft est un studio indépendant. Il crée des apps pour Android, iPhone, le web, Windows et macOS, et mène chacune de la première spécification jusqu’au store, aux résultats de recherche et aux mises à jour qui suivent.',
      start: 'Lancer un projet',
      work: 'Voir les réalisations',
      projects: 'Projets',
      features: 'Fonctions livrées',
      code: 'Lignes de code',
      platforms: 'Plateformes',
      ads: 'Pubs sur les pages du studio',
    },
    services: {
      title: 'Ce que le studio crée pour vous',
      intro:
        'L’équipe qui a livré les apps ci-dessous peut créer la vôtre. Chaque domaine renvoie aux projets qui le prouvent.',
    },
    projects: {
      title: 'Le travail, fonction par fonction',
      intro:
        'Chaque projet ci-dessous liste ce qu’il fait pour la personne qui l’utilise. Appuyez sur {key} pour chercher une fonction.',
      filter: 'Filtrer les projets',
      all: 'Tous',
      find: 'Trouver une fonction',
      searchTouch: 'Touchez « Trouver une fonction » pour chercher une fonction.',
      index: 'Index des projets',
      features: 'Fonctions',
      platforms: 'Plateformes',
      stack: 'Technologies',
      shot: 'Écran {n} de {name}',
      more: 'Tout afficher ({n})',
      less: 'Afficher moins',
      openSource: 'Open source',
      source: 'Code source',
      arch: {
        title: 'Comment c’est construit',
        parts: 'Briques',
        flow: 'Flux de données',
        links: 'Relié à',
        design: {
          scale: 'Échelle et limites',
          data: 'Données',
          interfaces: 'Interfaces',
          reliability: 'Fiabilité',
          security: 'Sécurité et vie privée',
          performance: 'Performances',
          operations: 'Build et publication',
          tradeoffs: 'Compromis',
        },
      },
      kinds: {
        app: 'Apps pour tous',
        tool: 'Outils pour développeurs',
        client: 'Développement pour les clients',
        internal: 'Outils internes du studio',
        archive: 'Archives',
      },
    },
    process: {
      title: 'De la première spécification au store',
      intro:
        'Chaque projet ci-dessus a suivi les mêmes étapes. Un projet client les suit aussi, et le client voit chacune.',
    },
    contact: {
      title: 'Une idée d’app ?',
      intro: 'Dites au studio quoi construire : l’idée, les plateformes et l’échéance.',
      order: 'Commander une app',
      message: 'Ce qu’il faut construire',
      placeholder: 'Une app pour…, sur Android et le web, pour mars.',
      email: 'Votre e-mail, pour la réponse',
      name: 'Nom, si vous voulez',
      send: 'Envoyer la commande',
      sending: 'Envoi…',
      sent: 'Merci, la commande est arrivée au studio. La réponse viendra par e-mail.',
      failed: 'La commande n’est pas partie. Écrivez à {email}.',
      or: 'Vous préférez votre messagerie ? Écrivez à {email}',
      copy: 'Copier',
      copied: 'Copiée',
      subject: 'Un projet pour Workbench Soft',
    },
    palette: {
      results: 'Résultats',
      empty: 'Aucun résultat. Essayez un autre mot.',
      project: 'Projet',
      feature: 'Fonction',
      close: 'Fermer',
    },
    footer: {
      noAds: 'Les pages du studio n’affichent aucune pub, seuls les articles d’astrologie en ont.',
      releases: 'Versions',
      privacy: 'Confidentialité',
      about: 'À propos',
    },
    technologies: 'Technologies',
  },
  services: [
    {
      title: 'Apps mobiles',
      text: 'Apps Android et iPhone en React Native et Expo. Services en arrière-plan, mots d’activation, cartes, données hors ligne et achats intégrés. Publiées sur Google Play, ou en APK qui se met à jour seul.',
    },
    {
      title: 'Apps web et PWA',
      text: 'Apps Next.js, React et Astro qui s’installent sur l’écran d’accueil et s’ouvrent sans réseau. Hébergées sur Cloudflare Workers, avec des pages que les moteurs de recherche indexent.',
    },
    {
      title: 'Bureau et outils système',
      text: 'Apps natives en Rust et Tauri pour Windows et macOS. Hooks clavier, icônes dans la zone de notification, tri de fichiers avec annulation et installateurs qui se mettent à jour seuls.',
    },
    {
      title: 'Cartes, voix et audio',
      text: 'Cartes en direct avec guidage pas à pas. Mots d’activation et dictée hors ligne. Synthés, effets et MIDI dans le navigateur.',
    },
    {
      title: 'Lancement et croissance',
      text: 'Fiche et publication sur Google Play, Search Console, sitemaps et données structurées. AdMob et AdSense avec le message de consentement, puis un plan pour les premiers utilisateurs.',
    },
    {
      title: 'Ingénierie et outils IA',
      text: 'CI sur votre propre matériel, GitHub Actions partagées et des skills qui font suivre aux agents de code les règles d’une équipe, du ticket au merge.',
    },
  ],
  steps: [
    {
      title: 'Spécification',
      text: 'Chaque fonction commence par une spécification écrite dans le dépôt : ce qu’elle apporte à la personne, les parcours et les limites. Vous lisez et validez le même fichier.',
    },
    {
      title: 'Développement',
      text: 'Le travail se fait sur sa propre branche, avec sa base de données, son port et son émulateur. Chaque étape est un commit dont les vérifications passent.',
    },
    {
      title: 'Revue et livraison',
      text: 'Une pull request avec des schémas des parcours, puis la CI. Les vérifications au vert déclenchent le merge, et la doc change dans la même PR.',
    },
    {
      title: 'Lancement et suivi',
      text: 'Publication sur le store, référencement et mises à jour dans l’app. Le README, l’architecture et la doc des fonctions restent justes après chaque changement.',
    },
  ],
  projects: {
    baristep: {
      tagline: 'Un café digne d’un barista, étape par étape.',
      lede: 'Maîtrisez l’espresso et le latte art grâce aux illustrations, minuteurs, angles de tasse et vidéos de versement pour une ou deux tasses.',
      links: ['Téléchargements'],
      groups: [
        {
          features: [
            [
              'Guide du café',
              'Cappuccino au chocolat et latte avec cœur, tulipe ou feuille pour 1 ou 2 tasses. Dessins, minuteries et coches enregistrées guident chaque boisson. Les étapes de versement indiquent l’angle de la tasse et la hauteur du pichet. Le cercle et le cœur ont des vidéos muettes en boucle; les 33 autres scènes ont des images.',
            ],
            [
              'Versions et mises à jour',
              'Android cherche un nouvel APK GitHub au démarrage et au retour. Le menu affiche la version et permet une vérification manuelle; le téléchargement affiche sa progression. iOS et le Web ne contiennent pas de mise à jour APK.',
            ],
          ],
        },
      ],
    },
    memories: {
      tagline: 'Redécouvrez vos souvenirs sans renoncer à votre vie privée.',
      lede: 'Retrouvez chaque jour les photos de votre NAS, recherchez des personnes et le contenu des images, explorez les voyages sur une carte, retouchez et partagez des albums. Les originaux restent chez vous.',
      links: ['Ouvrir le site', 'App Store'],
      groups: [
        {
          features: [
            [
              'Rappel quotidien',
              'Une notification à l’heure choisie donne l’année et le lieu, par exemple « Il y a 3 ans au Japon ». Les voyages à l’étranger passent en premier.',
            ],
            [
              'Aujourd’hui',
              'Ce mois et ce jour dans chaque année de la bibliothèque. Un appui sur la date choisit un autre jour.',
            ],
            [
              'Voyages',
              'Plusieurs jours de photos à l’étranger forment un voyage. Un lien ouvre ses photos du premier au dernier jour.',
            ],
            [
              'Photos',
              'Chaque photo et vidéo, les plus récentes d’abord, sous un titre par jour. Les archives listent chaque année et chaque mois avec un total.',
            ],
            [
              'Filtrer par lieu',
              'Chaque jour indique où il s’est passé. Une barre de filtres cherche des lieux et choisit des appareils.',
            ],
            [
              'Photos d’appareil et de drone',
              'Les prises d’un appareil photo ou d’un drone ont leur propre groupe à côté de celles du téléphone.',
            ],
            [
              'Pincer pour redimensionner',
              'Un pincement règle de 1 à 6 vignettes par ligne, pour chaque grille, et le réglage reste entre les lancements.',
            ],
            [
              'Envoi groupé',
              'Un appui long lance la sélection. Les photos choisies partent vers n’importe quelle app en un seul partage.',
            ],
            [
              'Liens d’album',
              'Les photos choisies deviennent un lien. L’autre personne ouvre l’album dans un navigateur, sans app ni compte.',
            ],
            [
              'Memories dans le navigateur',
              'Le NAS sert l’app aux ordinateurs du tailnet, avec toutes les photos, le tri et la retouche comme sur le téléphone.',
            ],
            [
              'Ranger',
              'Des cartes étape par étape trient les photos du téléphone, les déplacent dans des dossiers datés sur le NAS et libèrent le téléphone.',
            ],
            [
              'Import depuis Google Photos',
              'Choisissez des photos dans Google Photos, et l’app les télécharge dans DCIM pour qu’elles partent sur le NAS.',
            ],
            [
              'Trier sur le NAS',
              'Les fichiers choisis sur le NAS reçoivent leur nom et leur dossier datés, sur le NAS et dans l’index à la fois.',
            ],
            [
              'Visionneuse',
              'Photos et vidéos en plein écran, avec un balayage vers la suivante. Les vidéos se lisent directement depuis le NAS.',
            ],
            ['Connexion au NAS', 'L’app trouve le NAS sur le Wi-Fi. Une connexion ouvre le dossier photos en WebDAV.'],
            ['Loin de chez soi', 'Une deuxième adresse via Tailscale atteint le NAS sans l’ouvrir à internet.'],
            [
              'Progression de la synchro',
              'Une bannière indique ce que contiennent le téléphone et l’index du NAS, ce qui tourne et ce qui suit.',
            ],
            [
              'Données mobiles',
              'La première synchro en données mobiles demande d’abord. Un interrupteur dans les réglages change la réponse.',
            ],
            [
              'Index sur le NAS',
              'Un indexeur sur le NAS lit les photos sur son propre disque, bien plus vite qu’une synchro en WebDAV.',
            ],
            [
              'Changer de téléphone',
              'Le nouveau téléphone reprend l’index de l’ancien, au lieu d’une première synchro qui prend des heures.',
            ],
            ['Langue', 'L’app suit la langue du téléphone. Android 13 et plus la règlent par app.'],
            ['Clair et sombre', 'Suit le téléphone, ou un choix fixe dans les réglages.'],
            [
              'Retirer les pubs',
              'Un achat unique sur Google Play masque les pubs sur chaque téléphone avec le même compte Google.',
            ],
            [
              'Memories Pro',
              'Gratuit : les 3 personnes qui ont le plus de photos, 5 recherches par mois sur ce que montre une photo, et l’édition. Un achat de A$7.99 sur Android ouvre chaque personne, la recherche sans limite, les liens d’album, la revue des doublons, la liste des voyages, la carte des lieux et le dessin, et retire les pubs.',
            ],
            [
              'Tri sur ordinateur',
              "L'app de bureau range un dossier dans les mêmes dossiers par année, lieu et jours que le téléphone.",
            ],
            ['Archives', 'Chaque année et chaque mois avec le nombre de photos. Un appui ouvre tout le mois.'],
            [
              'Liste des voyages et carte des lieux',
              'L’archive liste les voyages à l’étranger et les road trips, et place chaque photo GPS sur une carte, par année.',
            ],
            [
              'Personnes',
              "Le NAS regroupe les visages par personne, les personnes nommées d'abord. Une personne inconnue peut être fusionnée avec une personne nommée depuis sa fiche.",
            ],
            [
              'Journal d’une personne',
              'Des notes sur ce qu’une personne a fait et dit, avec la date et l’âge. Touchez une note pour la modifier ou la supprimer, et ajoutez des photos et vidéos du téléphone ou de la bibliothèque. Les photos du jour s’affichent à côté de chaque note, et un Google Doc lié se met à jour dans les deux sens.',
            ],
            [
              'Recherche par ce que montre une photo',
              'Trouvez un chien, une église, un passeport, du rouge ou des nuages, et ajoutez une personne ou un lieu comme Kiama. Le NAS repère les objets seul, sans cloud.',
            ],
            [
              'Dossiers d’événements dans tout explorateur de fichiers',
              'Ajoutez un mot entre crochets au nom d’un dossier, et le NAS rassemble des liens vers ces dossiers, pour que l’Explorateur Windows, un Mac ou une app de fichiers du téléphone les ouvre. Les clips de caméra ont un lien dans leur événement.',
            ],
            [
              "Page d'avancement de l'index",
              "Une page sur le NAS montre où en sont la détection des visages et l'indexeur.",
            ],
            ['Albums sur une personne', "L'album d'un enfant s'ouvre comme un carnet, un chapitre par année d'âge."],
            ['Tourner une photo', 'Une photo couchée est redressée dans le fichier sur le NAS.'],
            [
              'Modifier une photo',
              'Memories et Shuttrix partagent le recadrage, la rotation, le dessin et les légendes. Sur Android, Enregistrer remplace le JPEG, PNG ou WebP ; Enregistrer une copie garde la source. Le navigateur télécharge une copie.',
            ],
            ['Dessiner une image', "Le pinceau d'Aujourd'hui ouvre une feuille vierge avec tous les outils."],
            [
              'Photos du téléphone',
              'Les photos du téléphone apparaissent dans chaque grille, et Ranger les envoie au NAS.',
            ],
            ['Réglages', 'Une ligne par section avec sa valeur : rappels, galerie, NAS, maison.'],
            ['Doublons sur le NAS', 'Les paires de même heure et même taille, côte à côte, pour jeter la copie.'],
            ['Mises à jour', 'La version hors store trouve, télécharge et installe sa nouvelle version.'],
            [
              'Lumière, flou et polices',
              'Exposition de −6 à +6 EV, teinte, ombres et hautes lumières. Flou de fond elliptique et effet de bascule avec zone nette réglable. Polices avec ou sans empattement et à chasse fixe. Les réglages de prise de vue sont exclus.',
            ],
            [
              'Sur l’iPhone',
              'La même app sur l’iPhone : le NAS, ce jour les années passées, l’éditeur qui enregistre dans Photos et les achats sur l’App Store. Le tri du dossier de l’appareil photo reste sur Android.',
            ],
            [
              'Conserver des copies choisies lors du nettoyage',
              'Vérifiez les copies confirmées avant suppression, décochez les fichiers à conserver et consultez le nombre et la taille de la sélection. Seules les copies choisies passent la vérification finale du NAS.',
            ],
            [
              'Récupérer les médias des albums publics',
              'Les visiteurs des albums publics peuvent réessayer le chargement du média indisponible ou le télécharger. Fermer rend le focus à la vignette ; une réponse tardive ne change pas la sélection.',
            ],
          ],
        },
      ],
    },
    spotthecam: {
      tagline: 'Entendez les alertes radar sans sortir votre téléphone de votre poche.',
      lede: 'Sur Android, après activation des alertes en arrière-plan, les radars et limitations sont annoncés même écran verrouillé, sans ouvrir l’app avant chaque trajet. Carte officielle d’Australie et de Nouvelle-Zélande, guidage vocal et journal de trajets.',
      links: ['spotthecam.com', 'App Store'],
      groups: [
        {
          title: 'Sur la carte, dans tout navigateur',
          features: [
            [
              'Limites en direct',
              'Chaque radar affiche la limite du moment. En zone scolaire, le chiffre suit les horaires de la zone.',
            ],
            ['Recherche par quartier', 'Tapez un quartier, et la carte vole vers ses radars.'],
            ['Types de radars', 'Un appui ne garde que les types utiles. Le navigateur retient le choix.'],
            ['Me suivre', 'La carte vous suit et tourne selon votre cap. Noms de rues et panneaux restent droits.'],
            [
              'Détails du radar',
              'Un repère ouvre le type, l’adresse, la limite actuelle et un lien vers la source officielle.',
            ],
            [
              'Hors ligne',
              'La liste des radars et chaque zone de carte ouverte restent sur l’appareil. Elle s’installe comme une app.',
            ],
            ['Carte claire et sombre', 'Auto suit l’appareil, ou choisissez dans le menu de l’engrenage.'],
            ['Langues', "La carte et l'app Android en 9 langues."],
            [
              'Pages du site et pub',
              'Pages À propos, Comment, Types, Sources et Conditions, une page par caméra, une bannière sous la carte.',
            ],
            [
              'Réessayer les actions sur la carte',
              'Réessayez une recherche d’adresse sans perdre le point sur la carte. Le nom et le lieu restent disponibles pour réessayer les modifications des favoris ; les suggestions fonctionnent au clavier et au toucher.',
            ],
          ],
        },
        {
          title: 'App Android',
          features: [
            [
              'Badge de vitesse',
              'La vitesse et la limite apparaissent en voiture. La détection du train et de l’avion coupe les annonces routières. Les routes indiquées en mph gardent les miles par heure à l’écran et à la voix.',
            ],
            [
              'Alertes radar',
              'Un bip environ 20 secondes avant, puis « Radar devant. Limite 60. » Il arrive aussi sur l’écran verrouillé et signale un radar de l’autre côté de la route.',
            ],
            [
              'Alertes toujours prêtes',
              'Les alertes restent actives entre deux trajets et après un redémarrage de l’app par Android.',
            ],
            [
              'Au-dessus de la limite',
              '« Vous roulez à 72. Ralentissez. » Près des radars seulement, ou sur toute route.',
            ],
            ['Zones scolaires', 'La limite suit les horaires de la zone et le calendrier scolaire de la NSW.'],
            [
              'Alertes fortes',
              'Volume maximal sur le haut-parleur du téléphone, même en silencieux ou avec le Bluetooth. Chaque partie a son interrupteur.',
            ],
            [
              'Discret sur la musique',
              'Pendant la musique ou un podcast, la voix se tait, n’annonce que les vrais radars ou annonce tout. Les emplacements de radars ont leur propre interrupteur.',
            ],
            ['Voix de l’auteur', 'Une voix Pro enregistrée avec la propre voix du créateur de l’app.'],
            [
              'Les rues avec la voix choisie',
              'Avec Maisie, Ava ou Andrew, les noms de rue et leur limite passent aussi avec cette voix. Les enregistrements viennent de spotthecam.com, et une rue sans enregistrement passe avec la voix du téléphone.',
            ],
            [
              'Journal de trajets',
              'Trajets et marches s’enregistrent seuls. Chaque trajet sépare les km en voiture et les km à pied. Chaque parcours montre votre vitesse à chaque radar, en vert ou en rouge. Vos vitesses restent sur votre téléphone.',
            ],
            [
              'Tracé selon la limite',
              'La couleur du tracé montre votre vitesse face à la limite. Un appui montre la vitesse, la limite et la rue.',
            ],
            [
              'Statistiques du trajet',
              'Vitesse moyenne et maximale, la part du trajet au-dessus de la limite et de combien, les radars passés trop vite et le temps perdu dans les bouchons. Un repère sur la carte montre chaque bouchon.',
            ],
            [
              'Partager un trajet',
              'Un lien montre le parcours dans tout navigateur. Arrêter le partage le supprime du serveur.',
            ],
            ['Distance', 'De grands chiffres donnent les km du trajet en cours et le total du jour.'],
            [
              'Guidage pas à pas',
              'L’ordre le plus rapide entre les arrêts, virages annoncés à 500 m et 200 m, selon le trafic du jour. Un mauvais virage donne un nouvel itinéraire.',
            ],
            [
              'Options d’itinéraire',
              'Aller-retour, à pied ou sans péages. Des favoris comme Maison s’ajoutent à l’itinéraire d’un appui.',
            ],
            [
              'Hey Spot',
              '« Hey Spot, go to Bondi Beach, Manly and back. » Un modèle hors ligne sur le téléphone entend les mots d’activation.',
            ],
            ['Hey Spot, je suis dans quelle rue ?', 'L’app annonce la rue et sa limite.'],
            ['Écran allumé', 'La carte reste allumée sur le tableau de bord tant que l’app est ouverte.'],
            [
              'Mise à jour auto',
              'L’APK cherche une version plus récente sur GitHub, avec la taille, la progression et un bouton d’annulation.',
            ],
            [
              'SpotTheCam Pro',
              'Gratuit : 3 trajets en démarrage auto, les stats du dernier trajet et la voix Ava ou Andrew chaque semaine. Un achat unique lève chaque limite et masque les pubs.',
            ],
          ],
        },
        {
          title: 'App iPhone',
          features: [
            [
              'La même app sur iPhone',
              'La carte, les trajets, les alertes vocales, les itinéraires et Pro, désormais sur l’App Store.',
            ],
          ],
        },
      ],
    },
    'guitar-upscale': {
      tagline: 'Dites le titre d’un morceau et jouez avec ses tablatures, accords et paroles.',
      lede: 'La recherche vocale charge automatiquement les tablatures, accords et paroles synchronisées disponibles. Jouez d’un instrument virtuel, explorez gammes et doigtés, accordez votre guitare, créez des boucles multipistes et exportez en MIDI.',
      links: ['guitar-upscale.com'],
      groups: [
        {
          features: [
            ['Manche', 'Le manche remplit l’écran, marque les notes de la gamme et joue chaque note touchée.'],
            [
              'Gamme, accordage et capodastre',
              'Un bouton nomme la tonalité et le mode, et ouvre le choix de la gamme, de l’accordage et du capodastre.',
            ],
            ['Accordeur', 'Écoute par le micro, avec un cadran qui grandit avec la fenêtre.'],
            [
              'Accords de la tonalité',
              'Un accord par note de la gamme, par exemple Em F#dim G Am Bm C D pour mi mineur.',
            ],
            ['Rythmique', 'Un accord tenu joue un motif en rythme avec l’horloge. Les motifs sont modifiables.'],
            [
              'Liste de morceaux',
              'Morceaux intégrés et les vôtres. Ceux qui vont avec la gamme actuelle s’affichent en vert.',
            ],
            [
              'Recherche vocale',
              'Dites un titre. Les mots remplissent la recherche, et une carte lance le résultat après 4 s, sauf si vous en choisissez un autre ou annulez.',
            ],
            ['Hey Guitar', '« Hey Guitar, play Metallica One. » L’app répond « Listening » et le joue.'],
            [
              'Enregistrement MIDI',
              'Enregistre les notes et accords que vous jouez. Les notes jouées par l’app restent hors de la prise.',
            ],
            ['Looper', 'De courtes boucles sur plusieurs canaux jouent ensemble.'],
            [
              'Quantification',
              'Une durée de 1/1 à 1/64 règle la grille, l’enregistrement et le looper, comme dans Cubase.',
            ],
            [
              'Piano roll',
              'Dessinez, déplacez, étirez, copiez et effacez des notes. La règle marque couplet, refrain, pont et solo.',
            ],
            ['Vue tablature', 'Une piste en tablature façon Guitar Pro, avec une tête de lecture qui suit le morceau.'],
            [
              'Grille d’accords',
              'Les noms d’accords dans des mesures qui s’allument avec la chanson. Collez des paroles avec accords, et elles se calent sur la chanson.',
            ],
            [
              'Import de morceaux',
              'Les fichiers Guitar Pro et MIDI rejoignent votre liste. Un MP3 retrouve son morceau en ligne, avec les accords.',
            ],
            [
              'Trouver un morceau en ligne',
              'Cherche sur 4 sites de morceaux à la fois. Un morceau Songsterr devient un fichier Guitar Pro.',
            ],
            ['Détection d’accords et de gammes', 'Jouez, et l’app nomme l’accord ou la gamme qu’elle entend.'],
            ['Instruments', 'Instruments séparés pour la mélodie et les accords : sitar, banjo, koto, cordes et plus.'],
            [
              'Effets',
              'Réverbération et délai, chacun avec son interrupteur et ses curseurs. Le son change pendant qu’un curseur bouge.',
            ],
            ['Export MIDI', 'Les fichiers se téléchargent, ou partent par le menu de partage.'],
            [
              'Guitar Upscale Pro',
              'Un achat Google Play ouvre l’enregistrement, le looper, l’import et la recherche de morceaux et les habillages sur Android, et retire les publicités. Sur le Web, toutes les fonctions sont ouvertes.',
            ],
            [
              'Installation et hors ligne',
              'Une PWA qui s’ouvre en plein écran en paysage. L’APK Android se met à jour seul.',
            ],
            [
              'App iPhone',
              "La même app sur iPhone, avec les achats via l'App Store. Elle arrive sur l'App Store dès qu'un compte Apple existe.",
            ],
            ['Disposition', "Le manche prend tout l'écran, et les panneaux flottent sur ses coins."],
            [
              'Panneau de lecture',
              'Joue ce qui est chargé, avance pas à pas, mélange les morceaux et les enregistre. Le panneau d’accords montre un diagramme de doigté au-dessus de chaque accord. Un lien ?song=, ou une autre app comme Lumiere Player, ouvre une chanson.',
            ],
            ['Modes Easy et Pro', "Easy ne joue que les accords, pour qu'un débutant gratte avec."],
            [
              'Liens du morceau',
              "Un menu cherche le morceau ouvert sur des sites d'accords, de tabs, de vidéos et de paroles.",
            ],
            ['Gestion des morceaux', "Le propriétaire ajoute et retire les morceaux intégrés sur une page d'admin."],
            ['Réglages', 'La roue ouvre un tiroir, et chaque valeur survit au rechargement.'],
            ['Mises à jour Android', "L'APK de GitHub installe sa version plus récente. Play met à jour la sienne."],
            ['Publicité', "Des pubs jusqu'à l'achat de Remove ads. Le téléphone du développeur s'en passe."],
            ['Langues', 'Les écrans suivent le téléphone ou le navigateur, et les leçons existent en 10 langues.'],
            [
              'Relancer le téléchargement des sons',
              'Relancez le téléchargement des sons sans recharger la page. Fermer le message n’interrompt pas un téléchargement ; le texte d’aide et les liens gardent leurs actions habituelles.',
            ],
          ],
        },
      ],
    },
    tickalot: {
      tagline: 'Faites les courses, préparez vos bagages et planifiez ensemble, sans compte.',
      lede: 'Partagez une liste par lien et cochez en temps réel. Dictez les courses, comparez les prix de Coles et Woolworths, suivez l’ordre des rayons et préparez vos voyages.',
      links: ['tickalot.web.app', 'App Store'],
      groups: [
        {
          features: [
            [
              'Partage par lien',
              'Les deux téléphones voient chaque coche en direct. Les modifications faites hors ligne se synchronisent au retour du réseau.',
            ],
            [
              'Liste de base',
              'Ce que vous achetez d’habitude. Quelques appuis en font la liste de la semaine, avec quantités et notes.',
            ],
            [
              'Taper ou dicter plusieurs éléments',
              '« Croissants 2 paquets de 3, œufs bio » devient 2 éléments avec quantités. Anglais et russe.',
            ],
            ['Images', 'L’app choisit un emoji d’après le nom de chaque élément. Un appui ajoute une photo.'],
            [
              'Rayons du magasin',
              'Choisissez le magasin dans OpenStreetMap et tapez un rayon une fois. La liste suit ensuite votre parcours.',
            ],
            [
              'Rayons partagés',
              'Les rayons saisis par un client se remplissent pour chaque personne qui choisit le même magasin.',
            ],
            ['Prix Coles et Woolworths', 'Un prix unitaire sous chaque élément, le magasin le moins cher en vert.'],
            ['Bagages pour un voyage', 'Chaque voyage commence par une copie de votre liste de bagages habituelle.'],
            ['À voir', 'Des lieux tirés de Wikipédia, répartis sur les jours du voyage.'],
            ['Listes terminées', 'Une liste finie se range d’elle-même, sans ménage à la main.'],
            ['Clair et sombre', 'Suit le téléphone, ou un choix fixe.'],
            [
              'Mises à jour',
              'L’APK propose une version plus récente avec sa taille et un avertissement en données mobiles.',
            ],
            [
              'Publicité',
              'Un achat unique. Les personnes en Europe voient le formulaire de consentement avant toute pub.',
            ],
            [
              'Tick-a-Lot Pro',
              'Un achat Google Play ouvre les bagages, les choses à voir, l’ordre du magasin et les prix, et masque les publicités. Avant l’achat, gratuitement : 3 prix par liste, 1 visite dans l’ordre du magasin et 1 liste de chaque type.',
            ],
            ['Les courses de la semaine à deux', "L'un prépare la liste, l'autre la coche en rentrant."],
            ['Morceaux à apprendre', "Une liste de morceaux à la guitare, les plus voulus d'abord."],
            [
              'Modifier et supprimer',
              "Chaque champ s'enregistre seul, un appui coche, et une suppression propose Annuler.",
            ],
            ['Langues', "Une liste partagée s'ouvre dans la langue du téléphone qui l'ouvre."],
            ['Tick-a-Lot dans la recherche', "Des guides et une page d'accueil mènent de la recherche à l'app."],
            ['Licences open source', 'Les réglages listent chaque paquet de l’app sous le texte de sa licence.'],
            [
              'Listes longues',
              'Sur Android, un curseur vert au bord droit mène une liste de 80 articles à n’importe quel point. Il s’efface 1,5 seconde après l’arrêt.',
            ],
            [
              'Enregistrer les modifications et réessayer une annulation',
              'Les valeurs saisies restent affichées jusqu’à leur enregistrement. Terminé et Retour attendent les dernières modifications ; un échec d’enregistrement ou d’annulation peut être retenté.',
            ],
          ],
        },
      ],
    },
    keeppad: {
      tagline: 'Capturez une idée sans déverrouiller votre téléphone.',
      lede: 'Sur Android, dites « Hey Keep » pour dicter écran éteint. Enregistrez malgré les pauses, classez automatiquement vos notes et partagez-les ou envoyez-les à Memories.',
      links: ['keeppad.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Hey Keep',
              'Un mot d’activation que le téléphone écoute en arrière-plan. « Эй, Кип » marche aussi. Les réponses parlent avec Maisie, une voix féminine, masculine ou celle de l’auteur, et Adapter à ma voix règle le mot d’éveil sur vous.',
            ],
            [
              'Long enregistrement',
              'Une note Hey Keep continue malgré les pauses et l’écran verrouillé jusqu’à ce que vous touchiez Stop. Un enregistrement coupé par Android est gardé comme note.',
            ],
            [
              'Stop et continuer',
              '« Stop » termine la note aussitôt. « Hey Keep, continue » complète la note la plus récente.',
            ],
            ['Enregistrer avec le bouton', 'Les mots s’affichent à l’écran pendant que vous parlez.'],
            ['Enregistrements', 'Sur Android 13 et plus et sur iPhone, une note garde son son.'],
            [
              'Groupes',
              'À faire, Courses, Idées, Travail et plus. L’IA sur l’appareil choisit le groupe sur les téléphones qui l’ont.',
            ],
            [
              'Langues',
              'Une note utilise l’une des langues ou les deux. Sur Android 14, une note peut changer de langue à une pause.',
            ],
            [
              'Partage par lien',
              'L’autre personne ouvre la note dans l’app ou un navigateur, et vous la modifiez à deux en direct.',
            ],
            [
              'Envoyer vers d’autres apps',
              'Les nouvelles notes partent vers Obsidian, Notion, Todoist, Google Docs ou OneNote.',
            ],
            ['Site web', 'Les notes partagées s’ouvrent dans un navigateur, à côté des guides et des politiques.'],
            ['Mise à jour dans l’app', 'L’APK trouve une version plus récente, la télécharge et ouvre l’installateur.'],
            ['Clair et sombre', 'Suit le téléphone, ou un choix fixe.'],
            ['Publicité', "Une bannière sur l'accueil, après accord en Europe."],
            ['Retirer la pub', 'Un achat unique masque la bannière sur chaque téléphone du compte.'],
            [
              'Son fort par le haut-parleur',
              'Les réponses et les enregistrements passent par le haut-parleur du téléphone à plein volume. Les réglages activent le Bluetooth ou le volume du téléphone.',
            ],
            [
              'Les notes sur une personne vont dans Memories',
              'Une note qui commence par le nom d’une personne de Memories rejoint son journal sur le NAS de la maison.',
            ],
            [
              'KeepPad Pro',
              'L’app gratuite crée 3 liens et relie 1 app de votre choix. Un achat unique lève ces deux limites, ouvre l’envoi vers Memories et retire les pubs.',
            ],
            [
              'Défilement rapide',
              'Sur Android, un doigt tire le curseur de la liste des notes à n’importe quel point, jusqu’à la dernière note.',
            ],
            [
              'Notes dans la sauvegarde du téléphone',
              'La sauvegarde Android sur Google Drive garde les notes, les groupes et les réglages, et un nouveau téléphone les récupère. Les enregistrements restent dehors.',
            ],
            [
              'Rapports de plantage',
              'Un plantage sur Android envoie sa trace à Firebase Crashlytics, sans texte de note ni enregistrement.',
            ],
          ],
        },
      ],
    },
    servohop: {
      tagline: 'Trouvez du carburant moins cher et des bornes électriques dans toute l’Australie.',
      lede: 'Comparez les prix officiels sur une carte, consultez leur historique, créez des alertes et trouvez des bornes de recharge à proximité. Gratuit, sans compte.',
      links: ['servohop.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Prix sur la carte',
              'Repères verts pour le tiers le moins cher, jaunes pour le milieu et rouges pour le plus cher. Des ondes colorées partent du prix le plus bas comme un séisme. Un prix qu’un flux n’envoie plus quitte la carte après 3 jours.',
            ],
            ['Votre position sur la carte', 'Un point bleu vous situe, avec une flèche qui tourne avec la boussole.'],
            [
              'Liste des stations',
              'Les stations visibles, les moins chères d’abord, avec enseigne, quartier et heure du dernier changement de prix. Elle signale quand les prix d’un État sont en retard. Sans connexion, elle garde la dernière zone avec ses prix et Réessayer.',
            ],
            [
              'Historique des prix',
              'La moyenne du jour sur une bande du plus bas au plus haut, sur 30, 90 ou 365 jours. L’année s’ouvre gratuitement pour 3 stations.',
            ],
            [
              'Alerte de prix',
              'Enregistrez une station et un carburant avec votre prix. Le téléphone vous prévient quand le prix passe en dessous, ou à son plus bas en 30 jours. Une alerte est gratuite.',
            ],
            ['Relevés des conducteurs', 'Là où l’État ne publie rien, les conducteurs envoient le prix affiché.'],
            [
              'Bornes de recharge',
              'Réseau, prises et puissance maximale. Les conducteurs signalent le prix au kWh, et l’app garde son historique.',
            ],
            ['Pages pour la recherche', 'Une page par État, quartier et station, avec données structurées et sitemap.'],
            [
              'Textes et guides du site',
              'La page d’accueil explique la carte en mots, et des guides expliquent les prix, le dispositif de chaque État, les carburants et la recharge.',
            ],
            [
              'Mise à jour auto',
              'L’APK vérifie GitHub au lancement et à chaque retour, et montre le téléchargement dans l’en-tête.',
            ],
            ['Retirer les pubs', 'Un achat unique sur Google Play, restauré sur un nouveau téléphone.'],
            [
              'ServoHop Pro',
              'Un achat masque les publicités et ouvre le graphique sur 365 jours, Hey Servo et une alerte de prix pour chaque station. Chacun marche d’abord gratuitement dans une limite.',
            ],
            [
              'Recherche de zone',
              "Cherchez une banlieue ou un code postal, et la carte s'y rend. Chaque ligne montre la distance, triée par prix, distance ou puissance.",
            ],
            [
              'Hey Servo',
              'Dites « Hey Servo, go to the nearest charger » et Google Maps lance le guidage. 7 jours gratuits, puis inclus dans Pro. Android uniquement.',
            ],
            ['Panneau carburant', 'Choisir essence, diesel, gaz ou bornes, AC lente ou DC rapide.'],
            ['Publicité', "Une bannière sous la liste : AdMob dans l'app, AdSense sur le site."],
            [
              'App Store',
              "L'app pour iPhone et iPad passe par l'App Store, en Australie seulement, car les prix viennent des données des États australiens. La fiche existe en 9 langues.",
            ],
            ['Langues', 'Les écrans existent en 9 langues et suivent le téléphone ou le navigateur.'],
            [
              'Les liens ouvrent l’app',
              'Un lien servohop.com vers une station, un quartier, un État ou l’accueil ouvre l’app Android sur cet écran.',
            ],
            [
              'Licences open source',
              'Les réglages listent chaque paquet open source de l’app avec sa licence. Un appui ouvre sa page npm.',
            ],
          ],
        },
      ],
    },
    songcatcher: {
      tagline: 'Vous aimez une chanson ? Dites « Shazam » sans toucher au téléphone.',
      lede: 'Sur Android, identifiez la musique même écran verrouillé et ajoutez-la automatiquement aux titres favoris de Spotify et à Lumiere. Retrouvez paroles et tablatures dans Guitar Upscale.',
      links: [],
      groups: [
        {
          title: 'Attraper un morceau',
          features: [
            [
              'Réveil à la voix',
              'Dites « Shazam », téléphone verrouillé dans la poche, et un bip répond. À l’écran, un grand bouton brille en attendant, remplit un anneau pendant l’écoute et tourne pendant l’enregistrement.',
            ],
            [
              'Reconnaissance du morceau',
              'Le téléphone calcule lui même l’empreinte audio de Shazam et interroge Shazam après 3 secondes de musique, puis à 6, 9 et 12. Seule l’empreinte quitte le téléphone. Une version avec ShazamKit d’Apple et un jeton de développeur interroge à la place le catalogue officiel de ShazamKit. C’est la voie légale pour une version payante sur Google Play.',
            ],
            [
              'Titres likés dans Spotify et Lumiere',
              'Chaque morceau rejoint les titres likés de Spotify et de Lumiere, avec la mention De SongCatcher.',
            ],
            [
              'Réponse à voix haute',
              'Une voix annonce la chanson enregistrée, ou qu’aucune n’a été trouvée, pendant que la musique baisse. Un titre russe, japonais, coréen ou chinois est lu par une voix de cette langue.',
            ],
            [
              'Recherche hors ligne',
              'Sans internet, l’empreinte attend sur le téléphone et part plus tard, pendant une semaine au plus.',
            ],
            [
              'Morceaux attrapés',
              'La dernière chanson s’affiche sur une carte avec sa pochette, son album et son année. Les précédentes, jusqu’à 50, suivent en liste. Un bouton enregistre les chansons en attente de Spotify sans nouvel enregistrement.',
            ],
            [
              'Paroles',
              'Toucher une chanson ouvre ses paroles depuis LRCLIB, gardées sur le téléphone après le premier chargement.',
            ],
            [
              'Chercher les tablatures dans Guitar Upscale',
              'Avec Guitar Upscale sur le téléphone, un bouton guitare sur la carte ouvre les tablatures de la chanson, comme dans Lumiere.',
            ],
            ['Langues', 'Les écrans et la voix en 9 langues, selon la langue du téléphone.'],
          ],
        },
        {
          title: 'Partagé avec les autres apps',
          features: [
            [
              'Micro partagé',
              'keepPad, Lumiere, SongCatcher, SpotTheCam et ServoHop entendent leurs mots de réveil en même temps. Une app tient le micro et passe chaque réveil à son app.',
            ],
            [
              'Moteur de réveil',
              'Un seul moteur entend chaque phrase : un petit modèle par phrase, réglé sur la voix du propriétaire, et un repérage de mots clés pour les phrases sans modèle.',
            ],
          ],
        },
      ],
    },
    consdr: {
      tagline: 'Quelle solution coûte le moins cher : novated lease, crédit auto ou paiement comptant ?',
      lede: 'Comparez le coût total en Australie, taxes, FBT, dépenses et intérêts perdus compris. Explorez les durées et partagez un calcul transparent avec ses sources.',
      links: ['consdr.com'],
      groups: [
        {
          features: [
            [
              'Trois options côte à côte',
              'Comparez le coût total de chaque option sur la même durée. Les champs invalides suspendent les résultats ; sélectionnez un champ signalé pour le révéler et le corriger.',
            ],
            [
              'Où va l’argent',
              'Chaque total se répartit entre la voiture, le financement, l’usage, les impôts et les intérêts perdus.',
            ],
            [
              'Réglages du leasing et du crédit',
              'Taux, valeur résiduelle, frais, carburant dans le leasing et exonération FBT.',
            ],
            [
              'FBT selon la voiture',
              'La règle pour une électrique, une hybride rechargeable ou une essence, selon la date de début et le prix.',
            ],
            [
              'Droits de timbre par État',
              'Les 8 États et territoires, d’après le prix, le type de voiture et la date de début.',
            ],
            [
              'Intérêts du compte',
              'L’argent grossit chaque mois sur un compte offset ou un compte épargne, pour une comparaison juste.',
            ],
            ['Emprunt immobilier', 'Combien une banque prêterait en moins tant que la voiture est remboursée.'],
            ['Calcul et sources', 'Chaque étape du calcul, avec une source pour chaque chiffre fixe.'],
            [
              'Questions fréquentes',
              'Réponses sur le leasing, l’exonération des électriques, les valeurs résiduelles et les prêts immobiliers.',
            ],
            [
              'Guides',
              'Des pages simples sur le novated lease, le FBT, la valeur résiduelle et les droits de timbre, avec des chiffres tirés des mêmes règles.',
            ],
            ['Saisies gardées', 'Un rechargement garde vos champs. Réinitialiser les vide.'],
            ['Hors ligne', 'Le calculateur s’ouvre sans réseau après la première visite.'],
            ['Thème de couleur', 'Auto, clair ou sombre.'],
            ['Retirer les pubs', 'Un achat unique dans l’app Android.'],
            [
              'Quelle durée de leasing coûte le moins',
              'La même voiture sur 1 à 5 ans, la durée la moins chère marquée.',
            ],
            [
              'Si vous quittez votre emploi',
              'Une date de départ donne le montant de rachat et quatre façons de sortir du leasing, chacune avec ce que vous payez et la perte.',
            ],
            ['Langue', 'Le calculateur en 9 langues, les montants en dollars australiens.'],
            ['Publicité', "Des blocs AdSense sur le site et une bannière AdMob dans l'app Android."],
            [
              'Pas de pub sur le téléphone du développeur',
              'Chaque version masque la bannière sur un téléphone avec la clé du développeur.',
            ],
            [
              'App iPhone',
              'Le calculateur, les guides et les pages dans une app iPhone, hors ligne dès le premier lancement. Elle attend l’App Store.',
            ],
            [
              'Retirer les pubs sur iPhone',
              'Un paiement sur l’App Store masque la bannière. Restaurer l’achat le reprend sur un nouvel iPhone.',
            ],
            [
              'Partager le résultat',
              'Vérifiez le verdict et le lien avant de copier ou de partager. Ajoutez les hypothèses du calcul si vous le souhaitez ; les montants privés restent hors de l’URL. La sélection manuelle reste disponible si la copie échoue.',
            ],
          ],
        },
      ],
    },
    games: {
      tagline: 'Des jeux de société pour amis et famille, sans inscription.',
      lede: 'Partagez un lien de salle et dessinez, devinez ou donnez des indices sur téléphone et navigateur. Un mode enfants est inclus. Construisez ensemble des réactions en chaîne dans Kinetic Studio.',
      links: ['Tous les jeux', 'Devine le dessin', 'Téléphone dessiné', "Duel d'indices", 'Kinetic Studio'],
      groups: [
        {
          features: [
            ['Salons par lien', 'Un lien réunit de 2 à 12 amis dans le même salon.'],
            [
              'Mode enfants',
              'Un enfant qui ne sait pas lire joue aussi : toucher un animal pour entrer, toucher une image pour deviner, entendre chaque mot lu à voix haute.',
            ],
            ['Devine le dessin', 'Dessine un mot, devine les dessins des autres, marque des points.'],
            [
              'Téléphone dessiné',
              "Une phrase devient des dessins puis revient, et l'album montre comment elle a changé.",
            ],
            ["Duel d'indices", 'Un jeu de mots en équipes où chaque indice est public et où voler rapporte.'],
            [
              'Outils de dessin',
              'Crayon, gomme, remplissage, ligne, rectangle, cercle, 20 couleurs, 4 tailles et annulation, avec de grandes couleurs pour les petits doigts.',
            ],
            ['Langues', 'Les pages et les salons sont en anglais et en russe.'],
            ['Publicité', 'Les jeux restent gratuits, avec une bannière sur les pages, le salon et les résultats.'],
            ['Apps Android et iOS', 'Les mêmes jeux dans une app installée.'],
            ['Look de fête', 'Une lueur de soirée, ou des pastels bonbon en mode clair, avec une couleur par jeu.'],
            [
              'Choix au premier lancement de Kinetic',
              'Commencez par un exercice guidé, la campagne, un atelier vide ou un exemple modifiable. L’aide rouvre le choix ; les liens de projet et d’invitation s’ouvrent directement.',
            ],
            [
              'Mixeur audio de Kinetic',
              'Réglez séparément le volume général, les effets et la musique, avec un aperçu discret et une nouvelle tentative en cas d’erreur. Le son démarre coupé, attend un geste et reste propre à chaque joueur.',
            ],
            [
              'Embrayages à friction de Kinetic',
              'Les embrayages passifs légers et lourds limitent le couple de chaque courroie. En surcharge, ils patinent ; après désengagement, le récepteur continue sur son élan. Le couple est réglable dans les ateliers libres.',
            ],
          ],
        },
      ],
    },
    langflip: {
      tagline: 'Ne retapez plus vos mots à cause d’un mauvais clavier.',
      lede: 'Corrigez automatiquement les mots anglais et russes et changez de disposition. Annulez les corrections, excluez des applications et champs, le tout hors ligne.',
      links: ['Télécharger'],
      groups: [
        {
          features: [
            [
              'Correction à la frappe',
              'Dès la 4e lettre, un mot qui n’a de sens que dans l’autre disposition y est retapé.',
            ],
            [
              'Mots courts',
              'Les mots de moins de 4 lettres changent sur Espace, Entrée ou Tab, seulement si l’autre disposition donne un vrai mot.',
            ],
            ['Chiffres gardés', 'ьз3 devient mp3.'],
            ['Annuler une correction', 'Pause juste après une correction rend le mot et le retient.'],
            ['Convertir à la main', 'Maj+Pause convertit le dernier mot dans l’autre disposition.'],
            [
              'Apps et champs ignorés',
              'Champs de mot de passe, fenêtres admin et toute app des réglages restent intacts.',
            ],
            [
              'Disposition sur l’icône',
              'La zone de notification affiche EN ou RU pour la fenêtre active, sur l’icône et dans l’info-bulle.',
            ],
            ['Pause d’un clic', 'Un clic sur l’icône coupe la correction, et l’icône devient grise.'],
            ['Changer d’un double clic', 'Un double clic sur l’icône change la disposition de la fenêtre active.'],
            [
              'Lancement à l’ouverture de session',
              'S’active au premier lancement, avec un interrupteur dans le menu de l’icône.',
            ],
            ['Fichier de réglages', 'Apps exclues et mots à garder, dans un seul fichier TOML.'],
            ['Continuer un mot', 'Les lettres ajoutées comptent comme la suite du mot, dans sa langue.'],
            [
              "L'icône",
              "Un А et un Я bleu marine sur une carte holographique, sur l'exe, les raccourcis et les Paramètres.",
            ],
            ['Installer sous Windows', "Un double clic sur Langflip.cmd le compile et l'installe pour l'utilisateur."],
            ['Menu de la barre', "Un clic droit sur l'icône ouvre le menu."],
            ['Journal des décisions', 'Un fichier journal dit ce que Langflip a décidé pour chaque mot, et pourquoi.'],
            [
              'Mise à jour depuis GitHub',
              'Cherche une nouvelle version une fois par jour et se met à jour en un clic.',
            ],
            ['Accueil au premier lancement', 'Une fenêtre donne les touches et montre où se trouve l’icône.'],
          ],
        },
      ],
    },
    'media-organizer': {
      tagline: 'Organisez des années de photos et vidéos dispersées.',
      lede: 'Triez par date de prise de vue et lieu, même hors ligne. Vérifiez les déplacements prévus, annulez-les et utilisez la structure de dossiers de Memories.',
      links: ['Installer'],
      groups: [
        {
          features: [
            ['Analyse', 'Liste chaque fichier du dossier choisi pendant qu’elle le parcourt.'],
            ['Dates de prise', 'Un ExifTool intégré lit la date, l’appareil et le GPS de chaque photo et vidéo.'],
            ['Lieux hors ligne', 'Le GPS devient un dossier de lieu sans réseau.'],
            ['Plan d’abord', 'L’app montre le nouveau dossier et le nom de chaque fichier avant tout déplacement.'],
            ['Déplacements', 'Les fichiers confirmés se déplacent, avec pause, reprise et nettoyage.'],
            ['Historique, annuler et rétablir', 'Chaque passage va dans un journal et se rejoue dans les deux sens.'],
            ['Réglages', 'Dossier de destination, renommer seulement, grouper par lieu et lieu du domicile.'],
            ['Tableau des fichiers', 'Lignes avec statuts, filtres, une carte des lieux et une barre d’état.'],
            [
              'Mise à jour auto',
              'Vérifie au lancement et au retour, montre le téléchargement, puis propose de redémarrer.',
            ],
            ['Installation en une commande', 'Une ligne PowerShell installe la dernière version, sans droits admin.'],
          ],
        },
      ],
    },
    'agent-skills': {
      tagline: 'Des skills qui font travailler un agent de code comme un studio.',
      lede: 'Des skills pour agents de code : écrire comme une personne, planifier dans une spécification, traiter un ticket, ouvrir une pull request et répondre à sa revue. D’autres auditent une app entière, ou mettent un site en ligne avec la recherche, les pubs et Google Play.',
      links: [],
      groups: [
        {
          features: [
            ['Style d’écriture', 'Un texte simple et court dans chaque réponse, commit et doc, sans le ton IA.'],
            ['Revue de code', 'Une revue sur checklist, chaque remarque vérifiée dans le code.'],
            [
              'Angles de revue',
              'Un sous-agent par angle, comme la sécurité ou les performances. Seules les trouvailles prouvées reviennent.',
            ],
            ['Pull requests', 'Descriptions de PR courtes avec schémas des parcours, et un commit par fil de revue.'],
            ['Commentaires de revue', 'Chaque fil de revue reçoit un commit et une réponse avec son SHA.'],
            [
              'Du ticket au merge',
              'Lit un ticket, le réalise dans son propre worktree, ouvre la PR et fait avancer le ticket.',
            ],
            [
              'Audit d’app',
              'Des relecteurs en parallèle par angle, comme la sécurité et la performance. Les remarques sûres sont corrigées.',
            ],
            [
              'Spécification d’abord',
              'Chaque fonction commence par une spécification dans le dépôt, et le travail la suit.',
            ],
            ['Une page', 'D’abord le texte complet, puis un résumé d’un écran en tête.'],
            ['Commandes via mise', 'Chaque commande passe par mise, avec les versions que fixe le dépôt.'],
            ['Traductions', 'Chaque texte sort dans toutes les langues de l’app, dans le même changement.'],
            ['Worktrees', 'Chaque changement a sa propre copie de travail, nettoyée après la fusion.'],
            [
              'JavaScript rapide',
              'Moins d’allers-retours et un bundle plus léger, avec la règle et le coût de chaque trouvaille.',
            ],
            ['Architecture', 'La plus petite structure en couches pour l’app, avec ses règles vérifiées en CI.'],
            ['Monorepos', 'Apps et paquets dans un seul dépôt, avec des outils fixés et un seul schéma d’API.'],
            [
              'Remise à zéro de l’historique',
              'Réduit l’historique à un nouveau commit initial, et garde un bundle en sauvegarde.',
            ],
            ['Réécrire un dépôt', 'Nouveaux noms, dossiers et docs, pour le même comportement.'],
            [
              'Aide sur un site',
              "Ouvre chaque écran dans votre Chrome, remplit les champs connus et s'arrête à la connexion ou au paiement.",
            ],
            ['Exécutions bloquées', "Trouve l'outil qui tient un port ou un fichier, l'arrête et relance l'étape."],
            ['Référencement', 'Search Console, Bing, un plan du site et des statistiques pour un site.'],
            [
              'Publicités',
              'AdSense et AdMob, avec des pubs de test dans les builds de debug et le message de consentement.',
            ],
            ['Publication sur Google Play', 'Un bundle signé avec un nouveau code de version, publié en test interne.'],
            ['Lancement en une fois', 'Référencement, publicités et publication sur Google Play, dans cet ordre.'],
            [
              'Marketing',
              'Les premiers utilisateurs selon un budget : le message, un calendrier de lancement et les posts.',
            ],
            ['Mises à jour dans l’app', 'Mise à jour auto pour les apps hors store, retirée du build Play.'],
            ['Noms et domaines', 'Vérifie un nom auprès des domaines, du registre des entreprises et des marques.'],
            [
              'Risques juridiques',
              'Analyse les licences, les SDK de données et les règles des stores, et corrige les points sans risque.',
            ],
            ["Icônes d'app", '10 icônes dans des styles adaptés, un choix dans le chat, puis toutes les tailles.'],
            ['Captures de démo', 'Données de démo, captures et courtes vidéos pour le README.'],
            ['Médias des stores', 'Les mêmes captures, vidéo et icône sur Google Play, le site et les installeurs.'],
            [
              "Parcours complet d'une version",
              'Installe la dernière version, parcourt chaque flux principal et rend compte par flux.',
            ],
            ['Voix', 'Joue chaque voix de synthèse vocale, pour qu’une personne en choisisse une.'],
            [
              'Commentaires Reddit',
              'Trouve les fils auxquels le dépôt peut répondre, rédige une réponse et la tape dans Chrome. La personne appuie sur Commenter.',
            ],
            [
              'Voix en fin de tour',
              "Une courte phrase dite à voix haute indique que l'agent a fini, attend ou demande.",
            ],
            ['Installation', 'Un seul clone relié à chaque agent de la machine. Une modification les atteint tous.'],
            [
              "Hooks de l'agent",
              "L'heure dans chaque requête, des blocages du navigateur intégré et de l'archivage, les serveurs MCP copiés dans Codex et Kimi.",
            ],
            ['Versions', 'Chaque push sur main qui passe les contrôles devient une version datée avec ses notes.'],
            [
              'Barres de progression',
              'Un long tour de Claude Code affiche chaque minute des barres texte pour le script, l’étape et toute la tâche, avec les minutes restantes.',
            ],
            [
              'File des fonctionnalités',
              'Chaque session réserve les fichiers qu’elle modifie. Les sessions aux fichiers communs attendent leur tour, les autres poussent directement sur main.',
            ],
            [
              'Règles de travail et de code',
              'Chaque session planifie, livre et rend compte de la même façon : une spec d’abord, une PR fusionnée aussitôt et un script pour les étapes laissées à une personne.',
            ],
            [
              'Découverte du contexte',
              'Une carte des sources et un catalogue de skills aident les agents à charger les règles du bon dépôt. Les chats cloud ont besoin d’un accès aux sources.',
            ],
          ],
        },
      ],
    },
    'local-ci': {
      tagline: 'Un script prépare une machine de dev et en fait le runner CI.',
      lede: 'local-ci donne à un Mac ou un PC Windows les mêmes outils de dev, puis l’enregistre comme runner GitHub Actions auto-hébergé. La CI des dépôts privés tourne alors sur cette machine, sans frais.',
      links: [],
      groups: [
        {
          features: [
            ['Préparation du Mac', 'Outils Homebrew, mise, le shell et la config git en un passage.'],
            ['Préparation de Windows', 'Les mêmes outils via winget. Un deuxième passage saute ce qui est en place.'],
            ['Runner auto-hébergé', 'La machine exécute les jobs CI des dépôts de l’organisation.'],
            ['Bouton de démarrage', 'Un double clic lance la dernière version de la CI.'],
            [
              'Page d’état de la CI',
              'Une page locale montre le runner et les tâches d’un coup d’œil, avec une barre de progression par release et la raison de chaque annulation.',
            ],
            [
              'Annulation des builds',
              'Le serveur de la page arrête un run remplacé et une release dont les Checks ont échoué. Le journal donne chaque cause.',
            ],
            [
              "Runners cloud d'abord",
              "Les jobs tournent sur des runners cloud gratuits tant qu'il reste des minutes, puis sur ce PC.",
            ],
            [
              'Releases',
              'Lancer la release d’une app sur la CI, construire des APK Android depuis le dernier main et les installer sur un téléphone branché. Install Dev ouvre aussi ses réglages développeur. Un nettoyage supprime, après confirmation, les vieux artefacts Actions et releases APK.',
            ],
            ['Se met à jour seul', 'Le PC installe chaque version quelques minutes après la fusion.'],
            [
              'Sites',
              "Deploy site lance le workflow de déploiement de chaque dépôt de l'organisation qui a un site, sur main. La page trouve le workflow seule.",
            ],
            [
              'Tendances CI',
              'Graphiques des exécutions par jour selon le résultat, du temps de build, de l’attente d’un runner et des étapes qui échouent le plus. Gratuit, depuis l’API GitHub.',
            ],
          ],
        },
      ],
    },
    'alina-photo': {
      tagline: 'Portfolio et réservation pour une photographe de famille à Sydney.',
      lede: 'Un site pour Alina, photographe de famille et de grossesse. Les clients parcourent ses galeries, réservent une séance sur place à une heure libre et reçoivent leurs photos par un lien privé.',
      links: [],
      groups: [
        {
          features: [
            ['Portfolio', 'Des galeries par type de séance, avec une vue plein écran et le balayage.'],
            ['Réservation', 'Choisir une séance, un jour et une heure libre. Les heures dorées portent un soleil.'],
            ['Questions', 'Un court formulaire pour qui n’est pas prêt à réserver, avec réponse par e-mail.'],
            [
              'Administration',
              'Connexion par lien e-mail, envoi et retouche des photos, confirmation des réservations, horaires et formules.',
            ],
            [
              'Synchronisation du calendrier',
              'Les créneaux occupés de Google Agenda bloquent les réservations, et un flux montre chaque réservation.',
            ],
            [
              'Polices',
              'Alina choisit les polices des titres, du texte et des libellés parmi 10 polices libres, ou importe les siennes.',
            ],
            [
              'Galeries clients',
              'Un lien privé avec de petits aperçus filigranés de toute la séance. Le client choisit les photos à garder et à retoucher, voit le montant à payer et télécharge les fichiers achetés une fois qu’Alina a coché Payé. Alina retouche une photo choisie avec Auto et des curseurs.',
            ],
            [
              'Avis',
              'Les clients laissent un avis avec des étoiles, et seuls ceux validés par Alina apparaissent sur le site.',
            ],
            [
              'Recherche',
              'Chaque page a un titre, une description et une photo pour la recherche et les aperçus de lien. Une page locale couvre le Sutherland Shire.',
            ],
          ],
        },
      ],
    },
    aspirationstyle: {
      tagline: 'Site portfolio et de commande pour une architecte d’intérieur.',
      lede: 'Le site de Maria Shilova, architecte d’intérieur. Les visiteurs parcourent ses intérieurs et commandent un projet, et Maria gère les galeries et dessine des intérieurs avec l’IA dans son propre espace admin.',
      links: ['aspirationstyle.ru'],
      groups: [
        {
          features: [
            [
              'Portfolio',
              'Galeries d’intérieurs, d’objets, de matériaux et de décor, avec un filtre et une vue plein écran.',
            ],
            [
              'Commander un projet',
              'Un formulaire sur l’accueil, chaque galerie et Contacts envoie la demande à Maria par e-mail.',
            ],
            ['Admin', 'Maria se connecte avec un code reçu par e-mail et ajoute galeries, photos et textes.'],
            [
              'Polices',
              'Elle choisit la police des titres et du texte parmi 10 polices libres avec le cyrillique, ou importe la sienne.',
            ],
            [
              'Générateur IA',
              'Dessine un intérieur à partir d’une demande en russe, d’un style et d’une photo de la pièce.',
            ],
            [
              'Recherche',
              'Yandex et Google lisent le titre, la description, la photo de partage et les données structurées de chaque page. Le plan du site liste les pages.',
            ],
          ],
        },
      ],
    },
    medpoisk: {
      tagline: 'Les prix des fournitures médicales dans les pharmacies et marketplaces de Moscou.',
      lede: 'Une app Android pour l’acheteur d’un établissement médical agréé à Moscou. Une recherche interroge pharmacies et marketplaces depuis le téléphone, sans serveur. Elle garde les pharmacies des districts choisis par l’acheteur.',
      links: [],
      groups: [
        {
          features: [
            [
              'Recherche de prix',
              'Une recherche interroge АптекаМос, Мегаптека, ДеалМед, IMSSTORE, Wildberries et Ozon en même temps, avec une ligne d’état par source. Les prix arrivent dans une seule liste, du moins cher au plus cher. Un appui ouvre l’offre dans l’app.',
            ],
            [
              'Districts de Moscou',
              'Des puces pour les 12 districts et Подмосковье gardent les pharmacies des districts choisis. La station de métro donne son district à chaque pharmacie. Les marketplaces restent avec une étiquette livraison.',
            ],
            [
              'Carte et lieu d’achat',
              'Saisissez un quartier ou une station, comme Жулебино, ou touchez Près de moi. Chaque pharmacie montre sa distance, Plus proche trie par elle, et une carte montre le prix le plus bas à chaque station avec les entrepôts des grossistes.',
            ],
            [
              'Prix de gros',
              'ДеалМед, IMSSTORE et la liste quotidienne de médicaments de Крона rejoignent la recherche avec une étiquette « опт » et leur stock. Une quantité donne le total de chaque offre.',
            ],
            [
              'Contrôles des sites',
              'Un site qui demande de prouver qu’on n’est pas un robot montre sa page dans un panneau. Une fois le contrôle passé, la recherche reprend en arrière plan.',
            ],
            [
              'Liste d’achats',
              'Une étoile enregistre l’article. Tout vérifier cherche chaque article enregistré à tour de rôle, avec l’avancement à l’écran. Il garde le prix le plus bas dans les districts choisis.',
            ],
            [
              'Distributeurs',
              'Les portails de gros de Протек, Катрен, Пульс et Фармкомплект s’ouvrent dans l’app et gardent la connexion.',
            ],
            [
              'Langues et mises à jour',
              'L’app suit la langue du téléphone, et les Réglages en proposent 9. À chaque démarrage, elle cherche un APK plus récent et propose de l’installer.',
            ],
          ],
        },
      ],
    },
    'app-updater': {
      tagline: 'Vérifiez et mettez à jour les apps Workbench Soft installées.',
      lede: 'Une app Android affiche les versions installées et récentes, permet de vérifier le lot et installe les mises à jour confirmées via Shizuku.',
      links: [],
      groups: [
        {
          features: [
            [
              'Filtre des apps',
              'Filtrez par nom ou identifiant et choisissez une suggestion. Effacer rétablit la liste. Le lot inclut aussi les apps installées masquées.',
            ],
            [
              'Mettre à jour les apps installées',
              'Vérifiez les apps installées à mettre à jour, leurs versions cibles et la taille des téléchargements avant Shizuku. Les apps absentes restent exclues ; une version modifiée impose une nouvelle vérification.',
            ],
            [
              'Se met à jour lui-même',
              "WBS Updater publie ses propres versions, s'installe en dernier de la passe et le téléphone le rouvre sur la version nouvelle.",
            ],
            [
              'Mettre à jour une app',
              'Un bouton Mettre à jour sur chaque carte passe seulement cette app à sa dernière release. Une carte en échec garde son bouton pour réessayer.',
            ],
            [
              'Installer une app manquante',
              'Une app publiée qui n’est pas encore sur le téléphone s’installe depuis sa carte.',
            ],
            [
              'Liste des apps',
              'Une carte par APK publié, rapproché des apps installées, mises à jour en tête. Un projet du studio sans APK reçoit un lien Ouvrir.',
            ],
            ['Liste enregistrée hors ligne', 'La dernière liste de releases s’affiche quand GitHub est injoignable.'],
            [
              'Configuration de Shizuku',
              'Ouvre Google Play ou Shizuku pour chaque étape manquante, puis lance la mise à jour.',
            ],
            [
              'Notes de version',
              'Chaque carte montre les notes de version, ou les commits depuis la dernière release.',
            ],
          ],
        },
      ],
    },
    ci: {
      tagline: 'Des étapes GitHub Actions partagées pour chaque dépôt.',
      lede: 'Un correctif ici atteint chaque dépôt à sa prochaine exécution.',
      links: [],
      groups: [
        {
          features: [
            [
              'Étape d’installation',
              'Installe les outils qu’un dépôt fixe dans mise, puis ses paquets depuis le lockfile.',
            ],
            ['Détails Dependabot', 'Garde le type de mise à jour de chaque PR Dependabot pour le job de merge.'],
            [
              'Merge auto',
              'Fusionne une PR Dependabot dès son ouverture, puis les vérifications tournent sur main. Une mise à jour majeure attend une personne.',
            ],
            ['Versions', 'Chaque push sur main qui passe les contrôles devient une version datée avec ses notes.'],
            [
              'Contrôle iOS et build simulateur',
              'Liste chaque partie Android seule sans plan iOS, et construit l’app pour le simulateur iPhone avec des captures de ses parcours de test.',
            ],
            [
              'Étape affected',
              'Les contrôles et la release d’un produit ne tournent que si ses fichiers ou ses paquets ont changé. Un push de docs ne publie aucune release.',
            ],
          ],
        },
      ],
    },
    'git-aliases': {
      tagline: 'Des alias git courts, prêts pour toute machine.',
      lede: 'Chaque alias est un petit script dans un seul dépôt, donc les mêmes commandes marchent sur chaque machine.',
      links: [],
      groups: [
        {
          features: [
            ['git a', 'Liste chaque alias avec ce qu’il fait.'],
            ['git sb', 'Choisit une branche par recherche floue et passe dans son worktree.'],
            ['git db', 'Choisit les branches à supprimer par recherche floue.'],
            [
              'Installateurs prudents',
              'Ils demandent avant chaque changement et sauvegardent chaque fichier qu’ils modifient.',
            ],
            ['Hook de lint', 'Chaque commit dans le dépôt lance le lint.'],
            [
              'Revenir à la branche par défaut',
              'git m récupère et fait un reset dur vers la branche par défaut du remote.',
            ],
            ['Versions', 'Chaque push sur main qui passe les contrôles devient une version datée avec ses notes.'],
          ],
        },
      ],
    },
    'gh-review-notify': {
      tagline: 'Une notification Mac pour chaque revue de vos pull requests.',
      lede: 'GitHub envoie les revues par e-mail, alors une validation peut attendre des heures. Cet outil vérifie toutes les 3 minutes et affiche une notification. Un clic ouvre le commentaire.',
      links: [],
      groups: [
        {
          features: [
            ['Revues et commentaires', 'Chaque revue et commentaire sur vos PR ouvertes, en moins de 3 minutes.'],
            ['Demandes de revue', 'Une notification quand quelqu’un vous demande nommément une revue.'],
            ['Rafales de commentaires', 'Plus de 4 nouveaux commentaires sur une PR arrivent en 1 notification.'],
            [
              'Premier passage silencieux',
              'Le premier passage enregistre les 3 derniers jours sans en afficher aucun.',
            ],
            ['Filtre des bots', 'Les commentaires de bots restent muets, sauf si vous les activez.'],
            ['État et test', 'Une option affiche l’état, une autre envoie une notification de test.'],
            ['Versions', 'Chaque push sur main qui passe les contrôles devient une version datée avec ses notes.'],
          ],
        },
      ],
    },
    'site-sources': {
      tagline: "Une extension Chrome qui enregistre les sources de n'importe quelle page dans un seul zip.",
      lede: "Appuyez sur Télécharger dans sa fenêtre et regardez la barre avancer. La page, chaque fichier chargé et le code d'origine des source maps arrivent dans un zip dans Téléchargements.",
      links: [],
      groups: [
        {
          features: [
            [
              'Télécharger depuis la fenêtre',
              "L'icône ouvre une fenêtre avec le site et un bouton Télécharger. Le travail continue quand elle se ferme.",
            ],
            [
              'Barre de progression',
              'Compte les fichiers trouvés, puis se remplit avec 12 sur 40 téléchargés et les échecs.',
            ],
            ['Un seul zip', 'Le HTML en direct et chaque script, style, image et police, rangés comme sur le serveur.'],
            ["Sources d'origine", 'Chaque source map avec son code rend les fichiers .ts, .tsx ou .vue.'],
            ['Langues', 'La fenêtre suit la langue de Chrome.'],
          ],
        },
      ],
    },
    'open-in-remote-repo': {
      tagline: 'Une extension VS Code qui ouvre un fichier sur GitHub, GitLab ou Bitbucket.',
      lede: 'Un fork de Open in GitHub de Stanislav Sysoev. Il ouvre ou copie le lien vers le fichier, son blame ou son historique, avec les lignes choisies marquées.',
      links: ['Marketplace'],
      groups: [
        {
          features: [
            ['Fichier, blame et historique', 'Ouvre chacun sur l’hôte distant, avec les lignes choisies.'],
            ['Copier un lien', 'Les mêmes liens vont dans le presse-papiers, avec un avis qui montre l’URL.'],
            ['Depuis l’explorateur', 'Un clic droit sur un fichier ou un dossier ouvre ou copie son lien.'],
            ['Main ou master d’abord', 'Les liens pointent vers une branche qui contient déjà le fichier.'],
            ['Hôtes et URL personnalisées', 'GitHub, serveurs GitHub, GitLab, Bitbucket et Bitbucket Server.'],
            ['Langues', "Commandes, réglages et messages suivent la langue d'affichage de VS Code."],
          ],
        },
      ],
    },
    archon: {
      tagline: 'Le lanceur du studio qui confie le travail aux agents de code.',
      lede: 'Archon réunit tout le dossier de travail dans une fenêtre. Il ouvre chaque app sur le téléphone ou le PC, confie des tâches à Claude Code dans une console par dépôt et montre ce qui tourne en ce moment.',
      links: [],
      groups: [
        {
          title: 'Sur chaque page',
          features: [
            ['Demander à Archon', 'Une commande dite ou tapée choisit l’outil et ouvre son onglet.'],
            ['Bande des tâches', 'Chaque tâche en cours, avec le temps écoulé et le temps restant.'],
          ],
        },
        {
          title: 'Chaque jour',
          features: [
            [
              'Installer Lumiere sur plusieurs appareils',
              'Un raccourci Windows met à jour le PC, les téléviseurs LG et les appareils Android connectés. Il affiche ensuite le résultat pour chaque plateforme.',
            ],
            ['Apps', 'Installer, mettre à jour et ouvrir chaque app sur le téléphone, la TV ou le PC.'],
            ['Pubs sur ce téléphone', 'Cache les pubs ou montre des pubs de test, dans toutes les apps ou une seule.'],
            ['À faire', 'Les points ouverts de chaque TODO.md partent vers un agent en un clic.'],
            ['Sessions', 'Les sessions d’agent arrêtées trop tôt reprennent d’une case cochée.'],
          ],
        },
        {
          title: 'Dépôts',
          features: [
            ['Agents', 'Cochez des dépôts, choisissez une tâche comme un audit, chacun reçoit une console.'],
            ['Docs', 'Le README, les docs et les specs de chaque dépôt, avec les schémas dessinés.'],
            ['Règles', 'Les règles que lit chaque agent, et les manques de chaque dépôt.'],
            ['Branches', 'Chaque branche et worktree, à garder, fusionner ou supprimer.'],
            ['Paquets', 'Chaque paquet avec sa dernière version, mis à jour par un agent.'],
            [
              'Contexte des agents',
              'Vérifie les règles et skills du dépôt choisi sans modifier les réglages des agents.',
            ],
          ],
        },
        {
          title: 'Services',
          features: [
            ['CI, Reddit et Memories', 'Les pages de la CI, de Reddit Desk et de l’indexeur du NAS en onglets.'],
            [
              'Chansons',
              "La chaîne de songfactory en tuiles : activez-les, réglez-les, lancez-en une seule ou faites toute une vidéo à partir d'un thème.",
            ],
          ],
        },
        {
          title: 'Réglages',
          features: [
            ['Voix', 'Choisit la voix de chaque agent.'],
            ['Clés', 'L’âge de chaque secret de CI, et son renouvellement par un agent.'],
          ],
        },
        {
          title: 'Le PC',
          features: [
            ['Archon sur le téléphone', 'Archon sur le tailnet, ouvert sur le téléphone comme une app.'],
            ['Restaurer un PC', 'Un script remet les clones, les règles, les hooks et les outils sur un nouveau PC.'],
            [
              'Déplacer l’espace de travail',
              'Déplace chaque clone dans un nouveau dossier et corrige chaque endroit qui nomme l’ancien.',
            ],
            ['Synchroniser les dépôts', 'Clone les dépôts manquants et met à jour les autres, 8 à la fois.'],
          ],
        },
      ],
    },
    'agent-skills-private': {
      tagline: 'Les règles et skills de l’organisation, par-dessus Agent Skills.',
      lede: 'Les skills liés à l’organisation workbench-soft. Ils déplacent des dépôts, installent la CI, renouvellent les secrets et font que chaque session d’agent planifie, livre et rend compte de la même façon.',
      links: [],
      groups: [
        {
          features: [
            [
              'Déplacer un dépôt',
              'Déplace un dépôt dans l’organisation et le rend privé, avec une CI qui reste gratuite.',
            ],
            [
              'CI et releases pour chaque dépôt',
              'Vérifie que chaque dépôt a Checks et Release, et ajoute ceux qui manquent. Une release se construit à côté de Checks et sort une fois qu’ils passent.',
            ],
            ['Renouveler les secrets', 'Renouvelle les secrets de CI et les clés, app par app.'],
            [
              'Règles de travail',
              'L’installateur fournit les règles privées et le catalogue de skills aux agents locaux, dont OpenCode.',
            ],
            [
              'Passerelle MCP',
              'Un serveur passerelle remplace les serveurs Google Play, GitHub, AdMob, AdSense et Reddit, et une session voit 7 outils au lieu de 238.',
            ],
            ['Releases', 'Une release datée pour chaque push vert sur main.'],
            [
              'File des fonctionnalités',
              'Les sessions sur une même app se relaient sur les fichiers partagés, puis une seule version sort.',
            ],
            [
              'Amélioration continue',
              'Huit tâches ChatGPT horaires couvrent le design et la facilité d’utilisation, l’accessibilité et la localisation, les performances, les builds et la CI, l’architecture, la fiabilité, la sécurité et la qualité.',
            ],
          ],
        },
      ],
    },
    'memories-demo-webdav': {
      tagline: 'Un NAS d’exemple avec des photos pour la revue Google Play.',
      lede: 'Un serveur WebDAV avec des photos d’exemple, pour qu’un relecteur Google Play se connecte à Memories sans NAS à lui. Il tourne comme Cloudflare Worker sur l’offre gratuite.',
      links: [],
      groups: [
        {
          features: [
            [
              'Bibliothèque d’exemple',
              '42 photos et 2 vidéos de 2015 à 2025, certaines avec des repères sur la carte.',
            ],
            ['Connexion', 'Un identifiant de relecteur, comme le demande un vrai NAS.'],
            ['Envois et tri', 'Envois et déplacements marchent, une tâche de nuit les efface.'],
          ],
        },
      ],
    },
    'memories-windows': {
      tagline: 'Le premier Memories : une app dans la zone de notification et un service de synchro sur le NAS.',
      lede: 'Un service dans Docker sur le NAS lisait la date de chaque photo dans une base par jour. L’app Windows attendait dans la zone de notification et ouvrait les photos prises ce jour-là. L’app mobile l’a remplacée.',
      links: [],
      groups: [
        {
          features: [
            ['Zone de notification', 'L’app attend dans la zone de notification. Un clic ouvre la galerie.'],
            ['Rappel quotidien', 'Une fois par jour, une notification vous appelle vers les photos du jour.'],
            [
              'Galerie par période',
              'Choisissez un jour ou une plage d’années, et les photos se chargent au défilement.',
            ],
            ['Fenêtre photo', 'Une photo en grand, la suivante et la précédente à une touche.'],
            ['Détails et carte', 'Les infos de l’appareil et le lieu sur une carte.'],
            ['Envoyer', 'Les photos choisies partent en une action.'],
          ],
        },
      ],
    },
    shuttrix: {
      tagline: 'Transformez votre téléphone en appareil photo créatif à réglages manuels.',
      lede: 'Photographiez les étoiles, la Lune, les portraits, les macros et les poses longues. Réglez facilement la mise au point, les ISO, l’obturateur et la balance des blancs, capturez en RAW et retouchez vos photos.',
      links: ['App Store'],
      groups: [
        {
          features: [
            [
              'Simple et Pro',
              "Un bouton en verre en haut choisit le mode. Une nouvelle installation s'ouvre en simple.",
            ],
            [
              'Mode simple',
              "Des pastilles d'objectif sur un curseur de zoom, puis Lumière, Chaleur et Couleur. Les modes sont en haut, et le déclencheur reste seul sous le pouce.",
            ],
            ['Nuit', "Le téléphone compose la photo à partir de plusieurs images pendant qu'une barre avance."],
            [
              'Astro',
              'Le ciel nocturne à main levée : étoiles nettes, Voie lactée et ciel sombre au lieu de gris ou orange.',
            ],
            [
              'Lune',
              'Zoom 10x et exposition pour la Lune : les mers et les cratères apparaissent, pas une tache blanche.',
            ],
            ['Pose longue', "Floute ce qui bouge : eau soyeuse, traînées de phares, foule qui s'efface."],
            [
              'Portrait',
              'Ce que vous touchez reste net, proche ou à 10 m, personne ou objet. Le reste devient doux, un curseur règle le flou.',
            ],
            ['Mini', 'Un effet maquette tilt shift en photo et en vidéo, avec le flou dans l’aperçu en direct.'],
            [
              'Macro',
              'Un insecte ou une goutte à 2 ou 3 cm, aussi grand que le téléphone le permet, avec la largeur du cadre en mm.',
            ],
            ['Panorama', "Une photo large d'un lent pivot, assemblée sur le téléphone."],
            ['Ralenti', 'Une vidéo à 120 ou 240 images par seconde, lue au ralenti.'],
            ['Accéléré', 'Une image chaque demi-seconde, lue 15 fois plus vite : nuages, couchers de soleil, foules.'],
            [
              'Objectifs',
              "Une pastille par objectif du téléphone, sur une seule échelle de zoom. En selfie, le zoom s'ajuste aux personnes du cadre.",
            ],
            [
              'Mise au point',
              "L'AF-C suit un sujet en mouvement et les visages. Un appui vise un point, et le réticule se déplace au doigt.",
            ],
            [
              'Focus peaking',
              'De fines lignes vertes marquent les bords nets de l’aperçu. Les photos et les vidéos restent sans elles.',
            ],
            ['Balance des blancs', 'Auto, préréglages ou kelvins sur une molette.'],
            [
              'Exposition',
              'ISO et temps de pose automatiques ou manuels. Lumière et EV utilisent toute la plage de correction de la caméra. Auto assombrit davantage les scènes sombres.',
            ],
            [
              'Réglage auto',
              'Un bouton du mode simple, ou un toucher sur l’aperçu, règle Lumière, Chaleur et Couleur pour la scène.',
            ],
            ['Couleur', 'Une seule saturation pour la molette COLOR et le curseur Couleur.'],
            [
              'Photo, vidéo et flash',
              'Photo déclenche au toucher sans attente supplémentaire de mise au point ni rafale ultérieure. Flash, RAW et repli matériel peuvent capturer plus tard. Maintenir lance une vidéo.',
            ],
            ['Lieu et réglages', 'Chaque prise garde où et comment elle a été faite, en balises EXIF.'],
            ['Taille des photos et vidéos', 'Les réglages choisissent la taille des photos et des vidéos.'],
            [
              'Format photo et originaux',
              'WebP, JPEG, PNG ou RAW + JPEG, plus, au choix, l’original de l’appareil et une copie avec la seule couleur.',
            ],
            [
              'Photo multi-images',
              'Une photo normale fusionne 5 images rapides en une, avec moitié moins de bruit et des bords plus nets.',
            ],
            [
              'Améliorer les photos',
              'Enhance renforce couleurs, netteté et ombres. Désactivé, il laisse une courbe sRGB fixe aux caméras ordinaires compatibles. Le mode Nuit et les autres caméras gardent leur traitement.',
            ],
            [
              'Photo raw',
              'Construit la photo à partir des images brutes du capteur jusqu’à l’appui, avec moins de bruit et plus de détails. Une pièce devant une fenêtre lumineuse reste claire. Activé par défaut.',
            ],
            ['Codes QR', "Un code dans l'aperçu reçoit un cadre et une pastille pour l'ouvrir."],
            ['Horloge', 'L’heure en haut à gauche, à la place de l’horloge du téléphone, loin des commandes.'],
            [
              'Galerie',
              'Partager ensemble les photos et vidéos sélectionnées. La miniature de la caméra se recharge après une suppression dans la galerie.',
            ],
            [
              'Plus',
              'Chaque mode Plus donne 3 prises gratuites : Astro, Lune, Pose longue, Macro, Mini, Mini vidéo, Ralenti et Accéléré. L’appareil affiche combien il en reste, et une prise gratuite reste dans la galerie. Un achat ouvre chaque mode sans limite et masque les publicités.',
            ],
            ['Publicités', 'Une bannière sous la grille de la galerie. Un achat unique la retire.'],
            [
              'Retoucher les photos',
              'L’éditeur partagé de Memories et Shuttrix recadre, pivote, dessine et ajoute des légendes. Enregistrer remplace le fichier, Enregistrer une copie écrit un nouveau JPEG.',
            ],
            ['Démarrage rapide', "Deux appuis sur le bouton marche ouvrent Shuttrix, même sur l'écran verrouillé."],
            ['Mises à jour', 'Un build hors store récupère sa nouvelle version sur GitHub.'],
            [
              'Rapports de bug',
              'Les réglages envoient le journal récent avec une note. Après un plantage, le démarrage suivant envoie le journal de ce moment.',
            ],
            ['Langues', 'En 9 langues, selon le téléphone ou le navigateur.'],
            [
              'Lumière, flou et polices',
              'Exposition de −6 à +6 EV, teinte, ombres et hautes lumières. Flou de fond elliptique et effet de bascule avec zone nette réglable. Polices avec ou sans empattement et à chasse fixe. Les réglages de prise de vue sont exclus.',
            ],
            [
              'App iPhone',
              'La même caméra sur l’iPhone : les molettes, RAW et ProRAW, les modes assemblés et les achats sur l’App Store. Elle est sur l’App Store. Le bouton marche et l’écran verrouillé restent sur Android.',
            ],
          ],
        },
      ],
    },
    farnear: {
      tagline: 'Plus qu’un appel vidéo : passez du temps ensemble.',
      lede: 'Invitez vos proches par lien sans compte. Dessinez sur un tableau partagé, regardez des vidéos, échangez photos et documents, jouez ou donnez un cours.',
      links: ['farnear.workbench-soft.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Installer Farnear',
              'Un bouton d’installation et un lien à envoyer à la famille. L’icône ouvre les salles enregistrées et permet de lancer ou rejoindre un appel.',
            ],
            [
              'Appels par lien',
              'Un lien est la salle. La personne qui crée l’appel rejoint tout de suite. Les invités choisissent le micro, la caméra et la sortie audio.',
            ],
            ['Reprendre un appel coupé', 'Un appel coupé réessaie 3 fois, puis propose Réessayer.'],
            [
              "Revenir à l'appel",
              "Vous avez changé d'application ? Le lien reconnecte sans bouton, et l'accueil affiche « Revenir à l'appel ».",
            ],
            [
              'Relais pour réseaux bloqués',
              'Cloudflare TURN prend le relais quand le chemin direct entre les réseaux échoue.',
            ],
            [
              'Partager le lien d’appel',
              'Chaque personne de l’appel peut copier le lien, ou l’envoyer par Gmail, e-mail, WhatsApp, Telegram ou une autre app.',
            ],
            [
              'Rejoindre avec un code',
              'Un code de 6 signes, dicté ou saisi sur l’accueil, ouvre l’appel tant que quelqu’un y est.',
            ],
            [
              'Salles enregistrées',
              'Un lien de salle enregistré sous un nom, comme Maman. Le même lien marche à chaque fois.',
            ],
            [
              'Tableau',
              'Chacun dessine au stylo, au surligneur ou au laser qui s’efface. Un glisser trace une ligne, une flèche, un rectangle ou un cercle. On peut effacer et annuler ses traits, et zoomer sur une page sur son propre écran.',
            ],
            [
              'Partager une image ou une vidéo',
              'Une personne charge une image ou une vidéo de 100 Mo maximum. Les autres la voient et dessinent dessus.',
            ],
            [
              'Musique sur le tableau',
              'Un fichier audio affiche son spectrogramme sur une échelle de fréquences logarithmique, avec le débit, la fréquence d’échantillonnage et le codec au-dessus. Le lecteur de la personne qui partage la joue chez tous.',
            ],
            [
              'Cours',
              'Une salle de cours : diapos préparées avant l’appel, crayon bloqué, minuteur, et les élèves suivent la page et le zoom. Les diapos gardent leurs traits pour le cours suivant, s’exportent vers un autre appareil, et l’élève ne reçoit que les nouveaux fichiers.',
            ],
            [
              'Exercices du cours',
              'Une question rapide avec oui ou non ou jusqu’à 4 réponses, un cahier à soi pour chaque élève que l’enseignant voit en grille, et des mots et des tampons que les élèves glissent à leur place.',
            ],
            [
              'Contacts et sonnerie',
              'Un appui sur une personne fait sonner son téléphone, avec Répondre et Refuser. Sans inscription. Un message texte arrive en notification.',
            ],
            [
              'Pub et retrait',
              'Des pubs autour de l’appel, aucune pendant. Un achat de A$2.99 les retire des salons de l’acheteur.',
            ],
            [
              'Farnear Pro',
              "Le tableau est gratuit. YouTube ensemble, les fichiers sur le tableau, les cours et le coloriage s'ouvrent chacun gratuitement pendant 3 appels. Un achat de A$5.99 sur Android retire la limite et les pubs.",
            ],
            [
              'App Android',
              'L’app web dans une enveloppe Android, avec des releases APK et AAB signées et des versions datées.',
            ],
            [
              'App iPhone',
              'La même app sur iPhone, avec les achats par l’App Store et la feuille de partage de l’iPhone. Elle est sur l’App Store.',
            ],
            ['Langues', 'En 9 langues, selon le téléphone ou le navigateur.'],
            ['Icône de l’app', 'Un portail téléphone en néon, sur Android et sur le web.'],
            [
              'Scène d’appel',
              'L’appel remplit la fenêtre. Une tuile est grande, les autres sont dans une bande. Un appui épingle une tuile en grand. Les détails des appareils d’un autre participant permettent de changer son micro ou sa caméra.',
            ],
            [
              'Partage d’écran',
              'Une personne partage un écran, une fenêtre ou un onglet. Les autres le voient en grand et dessinent dessus.',
            ],
            [
              'Prendre une photo',
              'Enregistre l’appel avec le tableau et l’écran partagé en PNG dans Téléchargements. L’image reste sur l’appareil.',
            ],
            [
              'Votre nom',
              'Le nom que les autres voient sur votre tuile. Changez-le sur la page d’accueil ou dans les réglages.',
            ],
            [
              'Arrière-plan vidéo',
              'Floutez la pièce derrière vous, ou placez-y une scène dessinée ou votre propre image.',
            ],
            [
              'Transcription et résumé',
              'Un appareil note ce que dit chaque personne. Le texte reste avec l’appel enregistré, avec un résumé par appel.',
            ],

            [
              'Rétablir les médias figés',
              'Le son et la vidéo reçus sont vérifiés séparément. En cas de blocage, la connexion est rétablie sans recharger, avec un nombre limité de tentatives.',
            ],
            [
              'Noms des appels partagés',
              'Le nom de la salle est synchronisé entre les participants et conservé avec le lien.',
            ],
            [
              'Documents partagés sur le tableau',
              'Partagez un PDF ou des diapositives PowerPoint, tournez les pages ensemble et retirez le fichier en gardant les dessins.',
            ],
            [
              'Texte sur le tableau',
              'Le bouton T écrit du texte sur le tableau, sur un fichier ou un écran. Chacun le voit, peut le corriger, l’effacer ou l’annuler.',
            ],
            [
              'Tampons sur le tableau',
              'Une étoile, une coche, une croix, un cœur ou un badge Bravo se posent sur le tableau d’un toucher, dans la couleur et la taille du moment, pour chacun.',
            ],
            [
              'Pages du tableau',
              'Nouvelle page ouvre une page vide sur le tableau pour tous. Les flèches tournent les pages, et chaque page garde ses traits.',
            ],
            [
              'Coloriage',
              'Un chat, un poisson, une maison, une voiture et une fleur à colorier. Un toucher avec Remplir colore une zone pour tous.',
            ],
            [
              'Morpion',
              'Un jeu à 2 sur le tableau. Chaque écran montre à qui le tour, qui gagne et la ligne gagnante.',
            ],
            [
              'YouTube ensemble',
              'Un lien YouTube collé se lit sur le tableau pour tous. Lecture, pause et saut sur un appareil les font bouger tous.',
            ],
            [
              'Contacts et salons',
              'L’accueil liste les contacts et les salons. Un contact est une personne, un salon est un lien que plusieurs personnes ouvrent.',
            ],
            [
              'Recherche et aperçu du lien',
              'Les moteurs de recherche lisent l’accueil en 9 langues. Un lien partagé affiche l’icône et le nom de Farnear.',
            ],
            [
              'Messages pendant l’appel',
              'Un bouton Messages envoie de courtes lignes qui arrivent même quand la vidéo ne passe pas.',
            ],
            ['Bulles d’aide des boutons', 'Chaque bouton à icône affiche son nom au survol ou après un appui long.'],
            [
              'Fermer Farnear et retirer ses autorisations',
              'Un bouton marche-arrêt termine l’appel et la sonnerie. Dès Android 13, l’app retire aussi ses accès à la caméra, au micro et aux notifications.',
            ],
            [
              'Réactions et mains levées',
              'Un cœur, un bravo, un rire, une fête ou un feu d’artifice s’élève de votre vignette et au-dessus du tableau. Une main levée reste jusqu’à ce que vous la baissiez.',
            ],
            [
              'Récupérer une invitation',
              'Annulez ou modifiez la recherche d’un code de salle en cours. Si la copie ou le partage échoue, sélectionnez le texte complet de l’invitation et envoyez-le manuellement.',
            ],
          ],
        },
      ],
    },
    skyaltar: {
      tagline: 'Découvrez le ciel à travers les cultures anciennes.',
      lede: 'Pointez votre téléphone vers le ciel pour identifier étoiles, planètes et constellations. Explorez leurs légendes et des thèmes illustrés accompagnés de musique d’ambiance.',
      links: ['Guide d’astrologie', 'App Store'],
      groups: [
        {
          features: [
            [
              'Vue du ciel',
              'Étoiles, Soleil, Lune, planètes et 88 constellations sur la caméra, ou tournées à la main. Une boussole montre le nord, le haut et le bas.',
            ],
            [
              'Horloge',
              'Une horloge discrète avec la date en haut du ciel, dans la police du thème. Elle pâlit avec les boutons.',
            ],
            [
              'Étoiles de la caméra',
              "L'image de la caméra reste sombre. Ses étoiles scintillent avec une traînée d'étincelles et brillent d'or quand elles collent au ciel.",
            ],
            [
              'Thèmes des cultures',
              '19 cultures, de la Grèce et Rome aux Incas, à Sumer, à l’âge de pierre et au bosquet elfique celte. La galerie montre les 28 images de chacune.',
            ],
            [
              'Musique d’ambiance',
              'Chaque culture a son morceau calme, joué sur ses instruments anciens, et la Grèce la chanson « Sky Altar » de Lyrienne. Coupez la musique, ou jouez vos fichiers ou un dossier entier.',
            ],
            ['Publicités et retrait', 'Les pubs restent hors du ciel. Un achat unique de $2.99 les retire.'],
            [
              'Sky Altar Pro',
              'Un achat de 4,99 A$ ouvre 18 cultures de plus, votre propre musique, et chaque conseil d’Aujourd’hui et Compatibilité dans Vos étoiles. Les publicités disparaissent. Sans Pro, une culture Pro est gratuite chaque nuit, Aujourd’hui montre son premier conseil, et Compatibilité s’ouvre pour 3 couples.',
            ],
            ['Langues de l’app', 'Les écrans et les noms des constellations en 9 langues.'],
            [
              'Mises à jour depuis GitHub',
              'L’app Android trouve une nouvelle version et l’installe. Les réglages ont « Rechercher des mises à jour ».',
            ],
            [
              'Astrologie',
              'Glissez depuis la gauche pour le thème natal, les conseils du jour et un score de compatibilité. Le signe du jour brille dans le ciel.',
            ],
            [
              'Aller à une constellation',
              'Cherchez une constellation par son nom, et le ciel tourne vers celle que vous touchez.',
            ],
            [
              'Mythes des constellations',
              'Chaque constellation a une fiche : le mythe de la culture du thème, ce qu’il faut observer et ses étoiles les plus brillantes avec leur distance. La galerie tourne le ciel vers elle. Touchez une constellation pour voir la figure du thème, et un bouton lit son mythe à voix haute.',
            ],
            [
              'Listes longues',
              'Sur Android, un doigt tire le curseur de la liste des constellations et de la galerie des thèmes à n’importe quel point.',
            ],
          ],
        },
      ],
    },
    memoire: {
      tagline: 'Retenez durablement du vocabulaire en quelques minutes par jour.',
      lede: 'Apprenez l’anglais ou le russe par répétition espacée, avec images, audio et conversation. Ajoutez vos mots et synchronisez vos progrès.',
      links: ['App Store'],
      groups: [
        {
          features: [
            ['Séries de mots', "De courtes séries : les mots à revoir d'abord, les nouveaux entre eux."],
            ['Façons de demander', "Une carte demande le sens, le mot, ce qu'on a entendu ou l'orthographe."],
            ['Ajouter un mot', 'Tapez un mot et recevez des cartes avec traductions et exemples.'],
            ['Images', "Une carte montre la photo de l'article Wikipédia du mot."],
            ['Mots intégrés', 'Environ 8 000 mots anglais avec niveaux CECR et traductions russes.'],
            ['Test de niveau', "Jusqu'à 6 manches de oui ou non sur des mots vrais et inventés fixent le niveau."],
            ['Thèmes', "14 thèmes comme l'informatique, le voyage, la cuisine et les mots d'enfants."],
            ['Rappels', "Des notifications locales aux heures choisies, seulement s'il reste des mots."],
            ['Mes mots', 'Une liste de cartes avec recherche, étoiles et suppression.'],
            ['Apparence et langue', 'Thèmes clair et sombre, et les écrans en 9 langues.'],
            ['Pratique orale', "Un chat sur une scène comme un café ou un entretien, au niveau de l'élève."],
            ['Synchro entre appareils', 'Les mêmes cartes sur téléphone, tablette et navigateur, liées par un code.'],
            ["Widget d'accueil", 'Le nombre de mots en attente et un mot avec son sens.'],
            [
              'Publicités et suppression',
              'Une bannière et une pub plein écran sur Android. Un achat unique les retire. Une puce Retirer les pubs se trouve au-dessus de la bannière.',
            ],
            [
              'Son',
              'Les mots sortent du haut-parleur du téléphone à plein volume. Les réglages permettent le Bluetooth ou le volume du système.',
            ],
            [
              'Memoire Pro',
              'Un achat de A$5.99 sur Android ouvre la pratique de conversation, la synchro, le widget et les 14 thèmes, et retire les pubs. Sans Pro, 3 conversations par semaine et un thème Pro gratuit chaque semaine.',
            ],
            [
              'Mises à jour',
              'L’APK de GitHub signale une nouvelle version de Memoire, la télécharge et ouvre l’installateur Android.',
            ],
          ],
        },
      ],
    },
    'lumiere-player': {
      tagline: 'Films, musique et livres audio de vos propres fichiers dans un seul lecteur.',
      lede: 'Parcourez dossiers, clés USB et partages réseau sans configurer de bibliothèque. Recherchez à la voix sur les appareils compatibles et reprenez la lecture sur téléphone, TV ou ordinateur.',
      links: [],
      groups: [
        {
          features: [
            [
              'Dossiers et lecture directe',
              'S’ouvre directement sur l’arbre des dossiers du téléphone, des clés USB et du NAS, et lit un fichier sans réglage ni analyse. Le fichier en cours reste surligné pendant la navigation. Un fichier ouvert depuis l’Explorateur ou le Finder déplie ses dossiers et fait défiler la liste jusqu’au fichier. En cours dans la barre de lecture ramène au morceau actuel. Chaque nouveau morceau ouvre ses dossiers et fait défiler la liste jusqu’à sa ligne. La pause et la reprise gardent la position de défilement.',
            ],
            [
              'Bibliothèque facultative et recherche du NAS',
              'Trouve le NAS sur le réseau, il ne reste que l’identifiant, et permet de cocher ses partages. Les dossiers de films, séries, dessins animés, musique et livres audio sont facultatifs et alimentent la recherche.',
            ],
            ['Reprise', 'Chaque fichier garde sa position, et la liste montre où vous en êtes.'],
            ['Sous-titres et audio', 'Pistes intégrées et fichiers du même dossier, cyrillique compris.'],
            ['Commandes', 'Sauter de 10 ou 30 secondes, changer la vitesse, aléatoire et répétition.'],
            ['Mises à jour', 'Trouve les nouvelles versions sur GitHub au lancement ou dans Mises à jour.'],
            ['Publicité', "Une bannière sur l'accueil, avec un déblocage unique dans la version Play."],
            ['Langues', 'En 9 langues, selon le téléphone ou le navigateur.'],
            [
              'Tactile sur téléphone',
              'Touchez pour le panneau, double touche sur un côté pour sauter, glissez pour avancer, balayez pour la luminosité et le volume, et un verrou tactile.',
            ],
            [
              'Boutons du lecteur',
              'Les commandes compactes laissent plus de place au film. Les actions secondaires sont dans …, avec les boutons épinglés et leur ordre enregistrés. Bas passe à la rangée suivante et masque le panneau depuis la dernière rangée.',
            ],
            [
              'Ignorer les sponsors',
              'Les vidéos enregistrées avec yt-dlp sautent leurs segments sponsorisés SponsorBlock.',
            ],
            [
              'Apparence',
              'Un look sombre et calme façon Google TV, un focus blanc et un lecteur qui tient sur le téléphone.',
            ],
            [
              'Haut-parleur du téléphone',
              'Sur le téléphone, la vidéo sort du haut-parleur à plein volume, même avec le Bluetooth. Bluetooth et volume du système s’activent dans les réglages. Si un appareil Bluetooth ne joue rien, comme une voiture sur la radio, le son repasse au haut-parleur du téléphone.',
            ],
            [
              'Bibliothèque musicale',
              "Les dossiers du téléphone, de l'USB et du NAS dans une seule bibliothèque, analysée en arrière-plan.",
            ],
            [
              'Lecteur de musique',
              'Artistes et Titres sont sur l’écran d’accueil, à côté des disques. La barre du lecteur reste sur chaque écran sauf la vidéo, avec un fil d’Ariane et un tri par artiste. Les titres live sont ignorés, par défaut.',
            ],
            [
              'MusicBrainz et YouTube',
              'Hey Lumi joue un titre, un artiste ou un style absent des dossiers. MusicBrainz trouve les titres, YouTube les joue.',
            ],
            [
              'Livres audio',
              "Les dossiers de livres par auteur, chacun avec sa couverture et sa progression. Un livre reprend là où il s'est arrêté, un peu avant après une pause. Après un saut par erreur, le chapitre reprend au même endroit.",
            ],
            [
              'Vidéothèque',
              'Les dossiers vidéo listent séries, saisons et épisodes, même aux noms de fichiers bancals. Dites « Hey Lumi, mets les dessins animés » ou une série avec sa saison et son épisode. La recherche trouve films et titres, tapés ou dits à la télécommande Google TV. Elle trouve aussi un film par son réalisateur, un acteur, un genre ou une année. Le téléviseur LG garde ces données sur le NAS.',
            ],
            [
              'Trouver les tablatures',
              'Avec Guitar Upscale, un bouton guitare ouvre les tablatures du titre en cours.',
            ],
            [
              'Version Google Play',
              "Google Play la met à jour, et les autorisations médias remplacent l'accès à tous les fichiers.",
            ],
            [
              'Commandes vocales',
              'Dites Hey Lumi, puis play et un titre, ou volume 40, en anglais ou en russe, téléphone verrouillé. Une pulsation montre qu’il écoute. Turn on Bluetooth connecte l’enceinte ou le casque et dit son nom. Play the last album of In Flames joue cet album, tout comme l’album d’une année comme 2016.',
            ],
            [
              'Musique en ligne',
              'Dans l’APK de GitHub, Hey Lumi joue un titre, un artiste, un album ou un style absent des dossiers, trouvé dans le catalogue MusicBrainz.',
            ],
            [
              'Lumiere Pro',
              'Un seul achat débloque les commandes vocales et Hey Lumi, et retire la pub. La voix est gratuite les 7 premiers jours.',
            ],
            [
              'App pour LG webOS',
              'Une app webOS pour télé LG affiche clés USB et dossiers NAS en arbre, trouve le NAS sur le réseau pour ne saisir que l’identifiant, et lit avec des boutons à l’écran, le choix des sous-titres et de la piste audio, et un titre de film dit à la Magic Remote. Au premier lancement, vous choisissez les dossiers de films, séries, dessins animés, musique et livres audio, et l’arbre les range par genre. Lumiere tient l’index à jour tout seul, et un titre comme Paddington démarre aussitôt.',
            ],
            [
              'Application Windows et Mac',
              "L'application LG TV en application de bureau pour Windows et Mac. Elle affiche le dossier personnel, chaque disque et chaque NAS, et se pilote au clavier ou à la souris. Sous Windows, elle se met à jour toute seule. Elle s’ouvre sur « Ouvrir des fichiers » et « Ouvrir un dossier », qui lisent tout de suite, et prend les dossiers de la bibliothèque par type via la fenêtre du système.",
            ],
            [
              'Reprendre la lecture',
              'Jusqu’à 20 films, épisodes et livres récents avec leur progression. Une ligne reprend là où vous vous êtes arrêté, et un épisode fini propose le suivant.',
            ],
            [
              'Look cinéma',
              'Un léger grain animé sur l’image, gardé pour le film suivant. Google TV passe aussi à la cadence d’origine du film.',
            ],
            [
              'Chansons captées',
              'Chaque chanson que SongCatcher capte rejoint les titres aimés, même app fermée. Une chanson absente des dossiers se lit sur YouTube.',
            ],
            [
              'Titres des films, séries et livres',
              'Le titre russe et anglais avec l’année depuis Wikidata, et le nom du fichier en petit gris dessous.',
            ],
            [
              'Analyse de la bibliothèque',
              'Une ligne au-dessus de la liste d’accueil indique le dossier en cours de lecture, les dossiers terminés et le temps restant, avec une barre. Les dossiers situés sur des appareils différents sont analysés en même temps. « Arrêter l’analyse » et « Analyser à nouveau la bibliothèque » se trouvent dans les Réglages. Le téléphone, la Google TV, la TV LG et l’ordinateur se comportent de la même façon.',
            ],
            [
              '« Tout lire » et « Tout en aléatoire » sur un dossier',
              '« Tout lire » et « Tout en aléatoire » sont des boutons à icône à droite de chaque ligne de dossier, ouvert ou fermé. « Tout lire » lit chaque film ou chanson du dossier et de ses sous-dossiers, dans l’ordre de l’arborescence. « Tout en aléatoire » lit les mêmes fichiers dans un ordre aléatoire.',
            ],
            [
              'Fil d’Ariane et un niveau plus haut ou plus bas',
              'Une rangée de boutons au-dessus de chaque liste montre le chemin jusqu’au niveau courant, et un appui sur l’un d’eux y mène. « Remonter », Retour sur la télécommande ou Échap remonte d’un niveau, et la ligne d’où vous venez prend le focus.',
            ],
            [
              'Lumiere comme lecteur par défaut',
              'Choisissez Lumiere une fois dans « Ouvrir avec », et un film ou une chanson venant d’un gestionnaire de fichiers, des téléchargements, d’une messagerie ou de l’Explorateur se lit tout de suite dans Lumiere, sans analyse de la bibliothèque. Sur le téléphone, le Google TV, Windows et le Mac. Le téléviseur LG ne donne aucun type de fichier aux applications.',
            ],
            [
              'Quatre destinations et filtre de contenu',
              'Récents / Reprendre, Favoris, Appareils et Bibliothèque restent visibles. Filtrez films, séries, dessins animés, musique ou livres audio indépendamment de la destination ; Retour depuis une racine ramène aux récents.',
            ],
            [
              'Recherche dans le média avec un casque',
              'Les commandes Bluetooth Suivant et Précédent déplacent la position du média en cours. Le mode Auto utilise cinq secondes par pression et accélère les pressions maintenues jusqu’à 120 secondes ; des pas fixes sont disponibles. Le matériel doit transmettre la commande.',
            ],
          ],
        },
      ],
    },
    'property-trends': {
      tagline: 'Trouvez des quartiers abordables et suivez l’évolution des prix immobiliers.',
      lede: 'Comparez les prix de vente et loyers sur une carte d’Australie, filtrez par budget et type de bien, consultez les historiques et ouvrez les annonces.',
      links: ['Ouvrir la carte'],
      groups: [
        {
          features: [
            ['Carte des prix', 'Chaque banlieue colorée selon son prix de vente médian.'],
            ['Filtres', 'Le type de bien et la période de la carte.'],
            ['Annonces sur realestate.com.au', 'Des boutons ouvrent la même recherche sur realestate.com.au.'],
            ['Fiche et historique', "La médiane d'une banlieue, le nombre de ventes et un graphique sur les années."],
            ['Recherche', 'Trouve une banlieue par nom ou code postal et y emmène la carte.'],
            ['Langues', 'En 9 langues, selon le téléphone ou le navigateur.'],
            [
              'Loyers',
              'Chaque code postal de NSW, VIC, QLD, SA et TAS coloré selon le loyer hebdomadaire médian des nouveaux baux.',
            ],
            ['Installer depuis le navigateur', "La version web s'installe comme une app avec son icône."],
            [
              'Publicités et suppression',
              'Une bannière AdMob sous la carte sur Android. Un achat unique de 2,99 A$ la retire. Le site web n’affiche aucune publicité.',
            ],
            [
              'Property Trends Pro',
              'Un achat de 5,99 A$ sur Android ouvre les loyers et tout l’historique des prix, et retire les publicités. L’app gratuite ouvre les deux pour 3 banlieues par jour.',
            ],
            [
              'App iPhone',
              'La même carte, Pro et les langues sur iPhone, avec le même code. Elle arrive sur l’App Store dès que le compte développeur est ouvert.',
            ],
          ],
        },
      ],
    },
    neurohop: {
      tagline: 'Des jeux neuropsychologiques pour les enfants de 2 à 12 ans, avec des consignes pas à pas.',
      lede: 'Une bibliothèque de jeux pour les parents et les spécialistes. Choisissez l’âge, le bloc cérébral selon Luria et l’objectif, comme l’attention ou la maîtrise de soi, et obtenez des jeux avec les étapes, le but et des façons de les rendre plus faciles ou plus difficiles.',
      links: ['neurohop.workbench-soft.com', 'Politique de confidentialité'],
      groups: [
        {
          features: [
            [
              'Catalogue avec filtres et recherche',
              'Des cartes avec une image, les âges, un court texte et l’objectif principal. Les filtres par âge, bloc cérébral, objectif, format et matériel se combinent, et la recherche trouve dès la saisie.',
            ],
            [
              'Page du jeu',
              'Chaque jeu en sections : âge, description, but, matériel, étapes, plus facile, plus difficile, variantes et conseils. Chaque jeu a son propre lien. Les textes des jeux sont en russe, les écrans en 9 langues.',
            ],
            ['Jeux premium', 'Une carte premium affiche un cadenas. L’abonnement Workbench ouvre le jeu complet.'],
            [
              'Jeu gratuit de la semaine',
              'Chaque semaine, un jeu premium s’ouvre sans connexion ni abonnement. Sa carte indique « Gratuit cette semaine », et sa page donne le jour où le suivant s’ouvre.',
            ],
            ['Publicité', 'Des bannières AdMob dans l’appli et AdSense sur le site. L’abonnement les masque.'],
            [
              'Réglages et forfait Workbench',
              'Connexion Google, la langue, le forfait avec Acheter et Restaurer sur Android, les choix de confidentialité des pubs et Supprimer le compte.',
            ],
            [
              'Administration',
              'Modifier chaque jeu, envoyer son image, modifier les listes d’objectifs et de formats, et importer de nombreux jeux depuis un fichier CSV.',
            ],
            [
              'Icône et fiche du store',
              'Un cerveau doux et souriant sur une tuile pêche. L’appli Android arrive sur Google Play après sa validation, l’appli iPhone suivra.',
            ],
          ],
        },
      ],
    },
    tripforge: {
      tagline: 'Transformez quelques mots en itinéraire de voyage chiffré.',
      lede: 'Indiquez destinations, dates et voyageurs. Explorez vols, itinéraire, hôtels, voiture et dates moins chères, puis envoyez les lieux à Tick-a-Lot.',
      links: ['tripforge.workbench-soft.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Demander',
              'Choisissez les lieux dans une liste de pays et de villes, un mois ou un jour dans le calendrier, le nombre de nuits et qui part, ou ouvrez un lien de Tick-a-Lot.',
            ],
            [
              'Vols',
              'Les allers-retours les moins chers autour de la date, un calendrier des prix et des liens vers Aviasales et Google Flights.',
            ],
            ['Lieux', 'Les incontournables et les coins secrets de chaque ville, filtrés par centres d’intérêt.'],
            ['Vers Tickalot', 'Un appui envoie le voyage dans Tick-a-Lot, en liste de lieux et liste de bagages.'],
            ['Réglages', 'La langue de l’app : celle du téléphone, ou l’une des 9.'],
            [
              'Publicités',
              'Une bannière et une publicité plein écran sur Android. Un achat unique Retirer les pubs les masque.',
            ],
            [
              'Tripforge Pro',
              'Un achat sur Android donne des recherches illimitées, des dates décalées jusqu’à 30 jours, jusqu’à 50 voyages enregistrés et aucune publicité. La version gratuite permet d’essayer : 3 recherches par mois avec le grand décalage et 1 voyage enregistré.',
            ],
            [
              'Pages du site pour la recherche',
              'Une page d’accueil par langue avec le formulaire, son titre, son aperçu et des données pour les moteurs, chacune dans le plan du site.',
            ],
            ['Mode sombre', 'L’app et le site suivent le thème du téléphone ou du navigateur.'],
            [
              'Récupération des recherches et voyages enregistrés',
              'Une recherche en échec ne consomme pas le quota quotidien. Réessayez ou quittez pour libérer la réservation. La suppression d’un voyage demande confirmation ; un échec de stockage le conserve.',
            ],
          ],
        },
      ],
    },
    'reddit-desk': {
      tagline: 'Rédige des commentaires Reddit sur un dépôt et les tape dans Chrome.',
      lede: 'Une app Windows pour la barre des tâches. Choisissez un dépôt, appuyez sur Trouver, et Claude Code rédige un commentaire pour chaque fil auquel le dépôt répond. Lisez le brouillon à côté du fil, puis appuyez sur Le publier pour moi et l’app le publie, ou ouvrez Chrome avec le brouillon dans le presse-papiers.',
      links: [],
      groups: [
        {
          features: [
            ['Choix du dépôt', 'Une liste de chaque dossier git sous la racine.'],
            ['Subreddits', 'Claude lit le dépôt et remplit les subs qui lui vont.'],
            ['Trouver des fils', 'Claude Code trouve les fils auxquels le dépôt répond et rédige un commentaire.'],
            [
              'Journal',
              'Une barre en bas note chaque clic, chaque étape et chaque ligne de Claude, avec l’heure et le résultat.',
            ],
            [
              'File',
              'Les fils sont dans une liste, et le brouillon du fil choisi s’affiche à côté avec un bouton principal.',
            ],
            [
              'Brouillons',
              'Le texte dans la zone est le texte qui part. Chaque modification s’enregistre toute seule.',
            ],
            [
              'Exécutions et erreurs',
              'Chaque exécution montre son étape, une barre et le temps restant. Une erreur propose sa solution sous forme de bouton.',
            ],
            ['Raccourcis', 'Chaque action principale a son raccourci, comme Ctrl+Entrée pour le bouton principal.'],
            ['Ouvrir dans Chrome', 'Chrome ouvre le fil avec le commentaire saisi, prêt à publier.'],
            ['Le publier pour moi', "L'app tape le commentaire dans sa propre fenêtre Chrome et appuie sur Save."],
            ['Onglet publications', 'Rédige des posts sur les dépôts choisis dans les subs qui conviennent.'],
            ['Captures et vidéos', 'Chaque post liste les médias du dossier de captures du dépôt.'],
            ['Ouvrir un post', 'Chrome ouvre la page de publication du sub avec le post rempli.'],
            ['Risque de ban', 'Une ligne évalue le prochain post, et chaque carte son sub.'],
            ['Post pour testeurs', "Un post qui cherche des testeurs pour une app Android d'une liste."],
            ['Dans Archon', "L'onglet Reddit d'Archon affiche cette fenêtre dans un cadre."],
            ['Aide', 'Le bouton ? explique l’app, les raccourcis, le risque de ban et la configuration.'],
            [
              'Mises à jour',
              'L’app se met à jour seule depuis GitHub. Au démarrage et une fois par jour, elle propose Mettre à jour ou Plus tard, et n’installe que des builds signés.',
            ],
            ['Langue', "Les réglages ont une liste : la langue du système ou l'une des 9."],
            ['Liste des faits', 'Chaque fil publié ou ignoré, avec sa date.'],
          ],
        },
      ],
    },
    songfactory: {
      tagline: 'Transforme un dossier de chansons en longue vidéo en boucle pour YouTube et la met en ligne.',
      lede: "Songfactory enchaîne les chansons d'un thème sur un fond en boucle, écrit les chapitres et la miniature, et publie la vidéo selon un planning. Claude écrit le texte, et ComfyUI peut dessiner le fond.",
      links: [],
      groups: [
        {
          features: [
            [
              'Atelier audio',
              'Nettoyer ou améliorer les chansons dans une fenêtre de bureau, en 9 langues, avec protection contre les noms de sortie identiques.',
            ],
            [
              'Pipeline en tuiles',
              "Douze tuiles mènent d'un thème à une vidéo YouTube et aux services de streaming : sujets, histoires, paroles, chansons sur Suno, nettoyage, vidéo, mise en ligne, couvertures et sortie. Chacune se lance seule avec ses réglages.",
            ],
            [
              'Catalogue des chansons',
              "Chaque chanson Suno a son dossier avec ses prises, ses paroles et sa couverture. Un seul lecteur joue n'importe quelle prise. La page d'une chanson montre ses étapes, Prises, Paroles, Visuels et vidéo, Sortie, et marque la suivante. Les tâches montrent leurs étapes et le temps restant. MP3 Upscaler est intégré aux prises : restauration et nettoyage par lots, mastering, référence sonore, tempo régulier, progression et arrêt, exports FLAC et MP3 et lecteur A/B.",
            ],
            [
              'Albums et la vidéo des refrains',
              "Un album a ses chansons dans l'ordre, une description et ses propres visuels. La vidéo coupe le refrain de chaque chanson et les enchaîne en fondu, avec des chapitres.",
            ],
            [
              'Sortie en streaming',
              "Les chansons partent vers Spotify, Yandex Music, VK et d'autres services via le distributeur RUMEDIA, en albums ou en singles. Chacune a sa couverture et sort sous l'artiste de son style.",
            ],
            [
              'Une vidéo par chanson',
              'Créer une vidéo en boucle par chanson et, au choix, une vidéo réunissant les chansons.',
            ],
            ['Installer et vérifier', 'Un script installe les outils, et un contrôle les vérifie.'],
            ["Longue vidéo d'une playlist", "Les chansons d'un dossier s'enchaînent en fondu sur un clip en boucle."],
            [
              'Nettoyage des artefacts IA',
              'Le build retire le souffle, l’éclat métallique et le grondement des chansons et garde les originaux.',
            ],
            [
              'Améliorer une chanson',
              'Une commande nettoie n’importe quelle chanson, rend la bande coupée par un encodeur avec perte et montre les deux spectrogrammes.',
            ],
            ['Boucle sans raccord', "Le clip joue à l'endroit puis à l'envers, et le saut de la fin disparaît."],
            [
              'Chapitres et miniature',
              'La description liste chaque chanson avec son début, et une miniature est créée.',
            ],
            ['Mise en ligne planifiée', 'Une commande publie avec le label IA et une heure de sortie.'],
            ['Texte de Claude', 'Claude écrit le titre et la description YouTube à partir des chansons.'],
            ['Fond par ComfyUI', 'Un prompt dans le fichier du thème fait dessiner le fond par ComfyUI.'],
            [
              'Vidéo ComfyStack et images du robot',
              'La tuile des clips anime la couverture avec LTX 2.3 dans un ComfyUI local, cale les lèvres sur chaque chanson, ferme la boucle avec Wan 2.2 et passe en 1080p avec SeedVR2. Sans couverture, un robot en dessine une sur Gemini, Google Flow, Krea ou SeaArt.',
            ],
          ],
        },
      ],
    },
    'disk-reorg': {
      tagline: 'Trie, dédoublonne et archive les dossiers selon des règles.',
      lede: 'disk-reorg déplace les fichiers vers un dossier de quarantaine et laisse chaque suppression au propriétaire. Les dossiers, les règles et les motifs protégés restent dans une config locale, hors de git.',
      links: [],
      groups: [
        {
          features: [
            [
              'Rapport de dossier',
              'Un rapport Markdown des nombres, tailles, années, types de fichiers et copies probables.',
            ],
            [
              'Doublons en quarantaine',
              'Garde la copie la mieux rangée de chaque fichier et met le reste en quarantaine.',
            ],
            [
              'Fichiers à jeter',
              'Installeurs, torrents et vieux billets partent en quarantaine selon des règles. Des motifs protègent les noms importants.',
            ],
            [
              'Tri par thème',
              'Les fichiers vont dans des dossiers par thème selon des règles, le reste dans un dossier de repli.',
            ],
            ['Boîte mensuelle', 'Les éléments de Téléchargements de plus de 30 jours vont dans un dossier par mois.'],
            [
              'Plans, déplacements et annulation',
              'Un essai à blanc écrit un plan modifiable, chaque déplacement va dans un journal, et l’annulation remet tout en place.',
            ],
          ],
        },
      ],
    },
  },
};

export default fr;
