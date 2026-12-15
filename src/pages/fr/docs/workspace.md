---
layout: ../../../layouts/Guide.astro
title: Outils Workspace — Paint local et impression
description: Lancer l’éditeur local et imprimer épreuves et lots séparément sous Windows.
---

## Paint local

Dans le workspace Windows configuré, récupérez les dernières modifications pour créer !Paint à la racine ou lancez `_run/paint.cmd`. L’éditeur est accessible uniquement en loopback. Fermez la console pour arrêter le serveur. `_run/paint.cmd --online` ouvre l’éditeur hébergé. Le remplissage IA privé exige un exécuteur authentifié ; la retouche gratuite fonctionne dans le navigateur. Voir le [guide Paint](/fr/docs/paint/).

## Print Mail

Print Test envoie et enregistre une épreuve. Print Rest envoie les exemplaires restants pour les épreuves enregistrées. Print All réimprime volontairement toutes les commandes du jour sans épreuve. Le suivi est par pièce jointe et conserve le nombre d’exemplaires. Un envoi ne prouve pas l’impression physique. Vérifiez l’imprimante avant répétition, surtout Print All. La messagerie et l’imprimante doivent être configurées.

## Qualité des commits : formatage et lint

Les commits Git locaux utilisent déjà un hook pre-commit commun pour les fichiers indexés, avec la version et la configuration du formateur fixées dans chaque dépôt. Les commits via l’API GitHub ou le site ne déclenchent pas ce hook.

Le déploiement prévoit une opération commune de commit via API qui formate les fichiers modifiés avant le commit. Le même déclencheur exécutera les règles de lint adaptées, appliquera uniquement les corrections sûres autorisées, puis relancera le formatage et les vérifications. Les autres diagnostics reviennent à l’agent auteur. Pas de modification des fichiers sans rapport ni de vérification complète avant chaque commit.

Main Checks et AutoHeal restent le filet de sécurité pour les modifications directes via API ou web et les outils indisponibles. Le lint complet, les tests et les conditions de publication restent sur main, sans attente supplémentaire du CI facultatif des PR. Le hook local existe ; l’intégration cloud, le lint ciblé et la couverture de tous les clients sont encore en cours.
