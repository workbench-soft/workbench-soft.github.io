---
layout: ../../../layouts/Guide.astro
title: "Atelier spatial Kinetic"
description: "Construisez et testez des machines dans un véritable espace 3D avec plans de travail, tracés spatiaux et dispositifs de signal."
---

Choisissez **Free workshop 3D** pour construire dans un véritable monde spatial. Les projets 2D conservent leur physique plane.

## Dessiner un tracé spatial

Choisissez une pièce prise en charge, comme une goulotte ou une poutre, puis le plan XY, XZ ou YZ. Placez le premier point sur une surface visible, un connecteur ou un plan explicite, puis ajoutez des points. Vous pouvez changer de plan depuis le dernier nœud, régler la profondeur, saisir des coordonnées ou accrocher l’extrémité à un connecteur.

L’aperçu utilise la même géométrie que le collider physique. Les angles trop vifs, auto-intersections et rayons insuffisants sont signalés avant validation. Enter ou **Done** valide le tracé en une seule action annulable. Backspace retire le dernier point ; Escape annule. L’orbite de la caméra préserve le brouillon. Les vues dessus, face et côté facilitent l’alignement.

## Signaux spatiaux

Pulse envoie un signal HIGH confirmé par le serveur pendant six ticks (0,1 seconde), puis revient à LOW. En Pause, l’appui est mis en attente. Reset efface les impulsions en attente. Un verrou SET/RESET peut conserver l’effet. Les minuteurs et snapshots pris en charge préservent les signaux en cours lors de la récupération.

L’inspecteur affiche la sortie confirmée par le serveur. Les révisions périmées et erreurs de stockage sont rejetées.

## Limites

Tous les éléments du catalogue ne disposent pas encore d’un collider spatial. Seuls les éléments pris en charge apparaissent en 3D ; les autres restent prévus ou disponibles en 2D. Le tactile, l’accessibilité, les performances mobiles et les tests humains restent des critères distincts.
