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

Le hook local commun formate les fichiers indexés, puis lance un lint ciblé
lorsque le dépôt épingle l'adaptateur et le déclare dans sa tâche lint : Ruff
pour Python, Oxlint pour les fichiers JavaScript et TypeScript pris en charge,
ShellCheck pour les fichiers shell explicitement listés dans la tâche lint
mise, et markdownlint-cli2 pour les fichiers `.md` et `.mdx` indexés si
l'outil est épinglé et déclaré dans cette tâche. Seuls les chemins exacts
sont vérifiés ; aucune correction automatique du lint n'est appliquée et la
durée est limitée. Les changements mixtes web et Markdown exécutent les deux
contrôles pertinents. Les adaptateurs non pris en charge restent dans Main Checks.

Un exécuteur dans un checkout de confiance permet aux agents cloud disposant
d'un shell autorisé d'utiliser les mêmes outils de formatage et de lint sur
des chemins exacts. Il ne doit être utilisé qu'avec une configuration de
dépôt fiable. Les sessions disposant uniquement d'un connecteur ne peuvent
pas exécuter d'outils locaux.

Les commits via l'API GitHub et le site contournent toujours le hook local.
Aucune opération serveur de commit via API n'est disponible pour le moment.
Main Checks et AutoHeal restent le filet de sécurité pour les modifications
directes via API ou web, les adaptateurs non pris en charge et les outils
indisponibles. Le lint complet du projet, les tests et les conditions de
publication restent sur main ; la couverture de tous les dépôts et la parité
AutoHeal sont encore en cours de déploiement.
