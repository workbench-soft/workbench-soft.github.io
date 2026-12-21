---
layout: ../../../layouts/Guide.astro
title: Système de design de Workbench Soft
description: Des règles, des jetons et des composants communs pour le Web, Android, iOS, TV et ordinateur.
---

[Documentation](/fr/docs/) · [Catalogue des applications](/apps/)

Les applications Workbench Soft partagent les règles d’espacement, de typographie, de couleur, de zones tactiles et de comportement des composants.

[Parcourir le catalogue du système de design](/fr/docs/design-system/catalog/)

## Les éléments du système

- **Règles.** Les commandes indépendantes gardent au moins 8 px d’écart. Les zones tactiles mesurent 44 px, ou 48 dp sur Android. Le focus clavier reste visible, le contraste suit WCAG 2.2 AA et la mise en page accueille les traductions longues et les grands caractères.
- **Jetons.** Le format [DTCG 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) distingue les valeurs de base, les rôles sémantiques et les valeurs de composant.
- **Thèmes.** Chaque produit peut associer sa palette aux rôles de couleur communs. Lumiere Player utilise `lumiereDark`, avec de l’or sur un fond presque noir. Les mêmes contrôles de contraste s’appliquent à chaque thème.
- **Guide.** Il explique le choix des composants, des conteneurs, des jetons et des tailles. On espace davantage les éléments moins liés. Un dialogue modal sert aux décisions qui empêchent de poursuivre.
- **Générateurs.** Ils produisent les variables CSS, les constantes TypeScript, les ressources Android en dp et sp et les constantes Kotlin et Swift. Chaque sortie contient une révision source et une somme de contrôle.

Le générateur produit désormais un instantané versionné pour le catalogue public. Il contient les valeurs des jetons, les recommandations d’accessibilité, le statut de chaque variante par plateforme et l’API React publiée.

## Intégrer le système

1. Synchroniser les règles, le guide et les fichiers nécessaires dans `design/vendor/wbs/`.
2. Importer le CSS à la racine et choisir le thème avec `data-wbs-theme`. Android intègre les ressources et Kotlin. iOS utilise Swift avec Dynamic Type.
3. Vérifier les fichiers hors ligne par rapport au manifeste. Une modification manuelle, un fichier manquant ou un jeton local supplémentaire bloque la compilation. Une seconde vérification échoue si un fichier gagne une couleur brute, comme un code hexadécimal, au lieu d’un rôle de couleur ; les anciens fichiers peuvent seulement perdre les leurs. Les couleurs de données et les éléments de marque, comme une couleur par type de fichier ou un dégradé de logo, peuvent figurer en exception avec une raison écrite.
4. Migrer les écrans par étapes. Les valeurs identiques passent en premier. Des captures avant et après documentent les changements visibles.

## Mise à jour et déploiement

Une modification des règles ou des jetons met aussi à jour le guide et cette page. Chaque application synchronise et vérifie sa nouvelle révision avant publication. Lumiere Player est le pilote sur le Web, les TV et Android. Les autres applications Web, puis les applications natives, les sites et les outils suivent.
