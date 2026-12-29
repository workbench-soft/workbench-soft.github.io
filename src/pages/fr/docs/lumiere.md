---
layout: ../../../layouts/Guide.astro
title: Lumiere Player — navigation et lecture
description: Séries, livres audio, recherche de position et formats sur téléphone, ordinateur et TV.
---

[Catalogue](/apps/) · [Lumiere](/fr/#lumiere-player)

## Commandes de lecture et autres actions

Sur Android, Google TV, LG webOS, Windows et macOS, ouvrez … près des commandes de lecture. Le menu ne montre que les actions absentes de la barre, même si celle-ci défile. Fermez-le avec X, Retour/Échap ou un clic ou appui extérieur. Quand la barre est personnalisable, la sélection des boutons déplace les actions entre barre et menu ; les commandes fixes de recherche dans un livre audio ne sont pas répétées.

Lorsque les commandes du film sont masquées, appuyez sur OK sur la télécommande ou sur Entrée pour mettre en pause ou reprendre la lecture. Le bouton Retour apparaît dans les commandes en pause. Ce bouton et la touche Retour de la télécommande ramènent à la liste.

Dans les réglages de chaque appareil, choisissez une durée minimale de 0, 1, 2, 5 ou 10 minutes. Par défaut, une vidéo de 2 minutes exactement repart du début. Une vidéo plus longue peut reprendre là où vous vous êtes arrêté. Vous pouvez aussi avancer dans les vidéos courtes.

## Séries et reprise

Sur Android, Google TV, LG webOS et ordinateur, l’application regroupe l’historique de lecture par type de contenu. Avec le filtre Tout, le groupe contenant l’élément le plus récent s’ouvre en premier. Lorsque vous ouvrez un autre groupe, le précédent se ferme. Sélectionnez un type de contenu pour afficher ses éléments dans une liste.

Ouvrez une série ou une saison pour parcourir ses épisodes ; un dossier ne lance pas la lecture. La reprise regroupe l’historique par série et ouvre la dernière saison regardée, même après le dernier épisode. Sélectionnez un épisode explicitement. Android/Google TV ouvre la saison indexée ou le dossier reconnu des épisodes lus directement ; webOS et ordinateur ouvrent le dossier. Un ancien historique Android sans dossier parent peut être irrésolvable. Films et livres audio reprennent normalement. X et confirmation retirent un élément et réinitialisent sa position.

## Livres audio

Le livre courant apparaît dans une grande carte de reprise. Ouvrez-le pour ses chapitres : repères intégrés si disponibles, sinon fichiers. Choisir un chapitre lance son début. Sur Android et Google TV, les marqueurs détectés tardivement mettent à jour la liste sans relancer la lecture. Sur Android, Google TV, webOS et ordinateur, sélectionner l’unique ligne du chapitre courant ne ramène pas le livre au début.

La barre de chapitre permet de se déplacer uniquement dans le chapitre courant ; la barre du livre affiche seulement la progression totale. webOS peut estimer les durées de chapitre inconnues. Les commandes libellées reculent ou avancent de 5, 10 ou 30 secondes, ou passent d’un chapitre/livre à l’autre. Les changements de chapitre ou de livre demandent confirmation ; les sauts temporels sont immédiats.

## Recherche de position

Glissez sur la barre ou utilisez la télécommande. L’image principale reste en taille normale sur sa position initiale ; un aperçu séparé montre la cible si possible. LG webOS affiche l’heure cible plutôt que de solliciter un deuxième décodeur natif. Relâcher effectue un seul saut et restaure l’état lecture/pause précédent.

## Son LG webOS

En cas de distorsion tandis que l’image avance, essayez Audio → Resync audio. Ce petit saut préserve piste, vitesse et intention de lecture. Le travail en arrière-plan est limité et une récupération bornée est tentée en cas de blocage confirmé du décodeur. Aucune garantie pour un défaut matériel particulier.

## Formats et fichiers externes

Les badges colorés MP3, MKV, etc. complètent jaquettes et indicateurs sur Android et l’interface commune ordinateur/webOS. Android, Google TV, Windows et macOS ajoutent les fichiers accessibles du même type au dossier lors d’une ouverture externe, à partir du fichier choisi. Si Android n’autorise qu’un fichier, seul celui-ci est lu. LG webOS ne prend pas en charge l’ouverture externe.

Sur Android, Lumiere fait défiler l’album ou la liste de l’artiste jusqu’au morceau. Si le morceau est absent de la bibliothèque, Lumiere affiche son dossier dans Appareils. Depuis l’Explorateur ou le Finder, Lumiere ouvre toujours le dossier dans Appareils.

Sous Android, changer d’application ou verrouiller l’écran ne met plus automatiquement la vidéo en pause. Pause et sortie restent normales ; l’OS peut terminer l’activité faute de mémoire.

Sur Android, la musique et les livres audio se mettent en pause lorsqu’une capture du microphone est détectée. La lecture reprend après la fin de la capture et de la perte temporaire de focus audio, sauf si vous l’avez mise en pause ou arrêtée. La reconnaissance utilisant le format mono à 16 kHz du détecteur partagé de mots d’activation dépend du focus audio. Aucun échantillon audio ni identité des applications qui enregistrent n’est recueilli.

Dans la prochaine version, la recherche du morceau en cours actualise la liste des fichiers si nécessaire. Sur iPhone, l’écran Musique affiche aussi un morceau ouvert hors de la bibliothèque et permet de le retrouver sans relancer la lecture.

## Fond de couverture des chapitres audio

Lorsqu’un livre possède une couverture, la liste des chapitres l’affiche en arrière-plan, avec une faible opacité. L’image reste fixe lors du changement de chapitre, ne reçoit pas le focus et disparaît si son chargement échoue. Sans couverture, l’arrière-plan habituel reste affiché. Disponible sur Android, Google TV, LG webOS et ordinateur.
