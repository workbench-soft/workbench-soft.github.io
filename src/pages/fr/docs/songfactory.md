---
layout: ../../../layouts/Guide.astro
title: Songfactory — catalogue et visuels
description: Écouter les prises locales, suivre la production et gérer les versions des pochettes.
---

## Écouter les prises

Sélectionnez une prise dans Song Catalog. La bibliothèque locale configurée est prioritaire et l’index est rafraîchi si le fichier manque. Le téléchargeur existant peut récupérer l’audio dans les dossiers standard ; les anciennes versions utilisent le secours du catalogue. Service et téléchargeur doivent être configurés.

## Production

Ready, In work, Upscaled et Released filtrent les chansons. Released signifie publié, pas simplement soumis à modération. Des badges indépendants suivent tempo, visuel, vidéo et explication des paroles.

## Visuels et logos

Dans Art & Video d’une chanson ou d’un album, choisissez fournisseur, modèle, source, images de référence et demande de modification. Comparez brouillon et versions intermédiaires, agrandissez si souhaité, puis appliquez la version retenue. La sortie utilise la pochette approuvée. Choisissez le groupe du logo indépendamment de l’artiste, importez le logo, prévisualisez et confirmez son remplacement. Le lettrage généré reste approximatif, sans identification automatique de police.

## Fournisseurs IA texte

Dans Catalog Settings, choisissez Claude Code (défaut), OpenAI Codex CLI connecté ou OpenRouter pour les tâches structurées compatibles. OpenRouter nécessite des identifiants serveur et permet de choisir un modèle ; Codex nécessite une connexion locale. Le navigateur mémorise le choix ; pas de basculement silencieux. Les images ont des réglages distincts.

## Comptes

Settings → Google accounts lance la connexion dans le navigateur partagé. Actualisez, choisissez un compte lié et Gemini ou Flow. Disconnect supprime le lien local. Si le compte est indisponible, la génération explicite s’arrête plutôt que de changer d’identité. Un service compatible et authentifié est nécessaire ; aucun compte n’est lié automatiquement.

## Écriture et vérification des paroles

**Nouvelle chanson** part d’une idée ou d’une courte histoire. On peut préciser la langue, les rimes, le rythme, la structure, des notes et une chanson de référence facultative. Sa langue, ses sections et son sens guident l’écriture, sans copier ses paroles. Le brouillon contient un titre, les paroles, une vérification et une suggestion sonore. Write again crée un autre brouillon.

**Bibliothèque de styles** reprend le son d’une autre chanson du catalogue, d’un style nommé enregistré ou d’un nouveau style proposé à partir des paroles. Les styles enregistrés affichent leur utilisation et les chansons associées. La chanson est enregistrée comme brouillon ; les crédits Suno ne sont dépensés qu’après Make new takes.

**Vérification des paroles** classe les constats par catégorie et gravité. Erreurs et avertissements ont des libellés et marques distincts. Les filtres préservent le brouillon et le focus clavier ; Go to line sélectionne les mots exacts. Les explications basculent entre russe et anglais. Les anciens rapports sans données bilingues restent clairement signalés comme anciens.

**Check all** revérifie les rapports absents ou périmés, en commençant par les chansons les plus récentes. Après un arrêt ou redémarrage, le traitement reprend et ignore les chansons terminées. Chaque exécution enregistre les nombres découverts, éligibles, ignorés, vérifiés, échoués et périmés. Une déconnexion arrête uniquement le worker de ce compte ; les autres peuvent continuer.


## Motifs récurrents et liste à éviter

Patterns compte sans IA les mots, débuts de lignes, titres et expressions répétés, ainsi que les chansons similaires à plus de 60 %. Les vérifications bilingues enregistrées ajoutent les paires de rimes présentes dans au moins trois chansons d’une même langue, les motifs, les ambiances et les dix chansons aux scores cumulés les plus faibles. Count again actualise le rapport. Les nouveaux brouillons et corrections reçoivent une liste allant jusqu’à 40 mots, rimes et expressions trop utilisés. Les anciennes chansons doivent être vérifiées à nouveau pour contribuer aux statistiques.
