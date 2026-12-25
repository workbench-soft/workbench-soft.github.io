---
layout: ../../../layouts/Guide.astro
title: Paint Studio — guide
description: Dessiner, retoucher, gérer des calques et améliorer des images localement avec l’IA.
---

[Ouvrir Workbench Paint](/paint/).

## Dessin et retouche

Ouvrez une image ou une toile vide. Choisissez pinceau, crayon, gomme, ligne, rectangle, ellipse ou flèche et réglez les propriétés. Pour le tampon de duplication, maintenez Alt (Option sur Mac), cliquez sur la source, puis peignez à destination. Le cercle source suit le décalage ; le contour progressif adoucit les bords. Shift contraint les traits à huit directions, les lignes à 45 degrés et permet carrés et cercles. Ctrl (Command) dessine depuis le centre. **Texte** (T) permet le texte multiligne, la police, la taille, la couleur, l’opacité, le gras et l’italique.

## Retouche

Le groupe Retouche contient Doigt, Correcteur localisé, Correcteur, Tampon de duplication, Lissage, Densité − et Densité +. **Taille**, Intensité et **Contour progressif** règlent chaque trait. À 0 % d'intensité, l'image reste inchangée.

- **Correcteur localisé** touchez ou peignez un petit défaut, et Paint le remplit à partir des pixels voisins.
- **Correcteur et Tampon de duplication** appuyez sur **Définir la source** puis touchez la source, ou cliquez-la avec Alt (Option sur Mac). Peignez ensuite la zone à corriger. Aligné garde la même distance à la source d’un trait à l’autre avec le Correcteur.
- **Doigt, Lissage, Densité − et Densité +** faites glisser pour mélanger les couleurs, adoucir la texture fine, éclaircir ou assombrir. Gamme limite Densité − et Densité + aux ombres, aux tons moyens ou aux hautes lumières.

Chaque trait s'annule en une seule étape. Les outils marchent à la souris, au stylet et au doigt, et les boutons répondent à Tab, Entrée et Espace.

## Sélection et transformation

Utilisez rectangle, ellipse, baguette magique ou sélection intelligente du premier plan/arrière-plan par couleur. Remplacez, ajoutez ou soustrayez la sélection ; Shift ajoute et Alt soustrait avec la baguette. Extrayez les pixels sur un calque séparé, déplacez-les ou redimensionnez-les par les poignées. Shift conserve les proportions ; Ctrl/Command redimensionne autour du centre. La sélection n’est pas une reconnaissance sémantique. Le texte raster reste constitué de pixels ; créez un calque de texte pour saisir des caractères. Pas d’OCR ni d’identification automatique de police.

## Sélection intelligente et raccourcis clavier

La sélection intelligente peut reconnaître un objet ou sélectionner les pixels du premier plan. Après une sélection réussie, Paint active automatiquement **Déplacer** pour permettre de déplacer immédiatement le résultat. Un calque d’objet existant et déverrouillé est sélectionné et rendu déplaçable ; un objet verrouillé reste sélectionné avec une invitation à le déverrouiller.

Le bouton **?** en bas à droite ouvre au-dessus de l’éditeur une aide non modale des raccourcis. Elle répertorie les touches des outils, les commandes d’édition, la navigation sur la toile, les modificateurs de sélection et les indications de l’outil actif. Échap la ferme et rend le focus au bouton d’aide ; un clic à l’extérieur la ferme aussi. Cette aide est séparée du panneau des propriétés et ne réduit pas l’espace de travail.

## Calques et navigation

Choisissez le calque actif, son ordre, sa visibilité, son verrouillage, son opacité et son mode de fusion. Annulation et rétablissement restaurent l’historique. Le projet conserve les calques ; l’export aplatit le rendu visible. Déplacez la toile depuis la zone vide, avec Espace ou le bouton central. La molette zoome autour du pointeur ou déplace selon le réglage. Ajustement, taille réelle, pincement à deux doigts et flèches de l’outil Main modifient la vue, pas la résolution.

Un indicateur de chargement s’affiche à l’ouverture d’une photo. L’éditeur local ouvre les images dans leur résolution d’origine jusqu’à 50 mégapixels et 16 384 pixels par côté si le navigateur dispose de suffisamment de mémoire, y compris les JPEG du Nikon D850 (8256 × 5504). Le format Nikon RAW (NEF) n’est pas pris en charge ; les limites des espaces partagés restent inchangées.

## Effet miniature

Sélectionnez un calque matriciel visible et déverrouillé dans un projet local. Ouvrez **Effet miniature** dans la barre latérale. Réglez le flou et la bande nette dans la prévisualisation. Désélectionnez la zone avant de lancer le réglage.

## Fluidité

Sélectionnez un calque matriciel visible et déverrouillé dans un projet local, puis ouvrez **Fluidité** dans le groupe Retouche ou dans la barre latérale. Choisissez **Pousser**, **Contracter**, **Dilater** ou **Restaurer**, réglez la taille, l’intensité et le contour du pinceau, puis faites glisser sur l’aperçu. **Afficher l’original** compare le résultat avec le calque. **Appliquer** modifie le calque en une seule étape annulable et **Annuler** le laisse intact.

Quand l’aperçu a le focus, les flèches déplacent le pinceau et Maj l’éloigne davantage. Espace commence et termine un trait, Échap l’annule. Plus, moins et zéro règlent le zoom et ajustent l’image. Fluidité ne fonctionne pas encore dans les salons partagés.

## Correction automatique des couleurs

Ouvrez la correction des couleurs et choisissez **Correction colorimétrique automatique professionnelle**. Auto affiche les valeurs proposées et peut conserver l’exposition pour respecter une ambiance volontairement claire ou sombre. Comparez les aperçus avant et après, puis ajustez les valeurs avant de les appliquer.

## Export

**Exporter** ou Ctrl/Command+S ouvre l’export PNG, JPEG ou WebP. Réglez dimensions ou préréglage, proportions, qualité et fond. JPEG ne conserve pas la transparence. Enregistrez le projet séparément pour poursuivre l’édition.

## Retouche locale et suppression d’objets

Sélectionnez la zone sur un calque modifiable et choisissez **Remplir la sélection par IA**. **Réparation locale (lisse, gratuite)** reconstruit les fonds lisses ; **Réparation locale (texture, gratuite)** cherche une texture proche et revient à la méthode lisse si nécessaire. Réglez la fusion des bords. Les deux modes traitent les pixels dans le navigateur, sans envoi d’image, compte ni téléchargement de modèle. Ils ne comprennent pas les instructions textuelles et ne garantissent pas la reconstruction sémantique. Annulez pour retrouver l’original.

## Agrandissement IA

Choisissez **Agrandir par IA**, le modèle Real-ESRGAN adapté aux photos, à l’animation ou à la vidéo et le facteur disponible 2× ou 4×. Le modèle est téléchargé à la première utilisation, puis exécuté localement dans un worker via WebGPU ou CPU. Les grandes images demandent temps et mémoire. **Voir l’original** compare ; **Enregistrer en PNG** enregistre ; **Ouvrir comme nouvelle image** remplace explicitement le document par un résultat aplati. Générer ou exporter la prévisualisation ne modifie pas les calques. Vérifiez les détails que l’IA peut inventer.

## Enregistrement

**Enregistrer le projet** conserve le document modifiable et marque sa révision enregistrée. Un export ne fait pas de même. Ouvrir, remplacer, créer ou quitter peut afficher un avertissement de modifications non enregistrées.

Pour reprendre après avoir fermé ou rechargé Paint, ouvrez **Fichiers récents** dans la barre d’outils et sélectionnez votre projet. Si la récupération locale était activée, Paint ouvre la dernière copie de récupération enregistrée dans ce profil de navigateur, avec l’historique des modifications qu’elle contient. Téléchargez un fichier avec **Enregistrer le projet** pour conserver une copie séparée ou ouvrir le projet dans un autre navigateur.

Générez d’abord un aperçu avant/après de la zone sélectionnée. Appliquez la retouche ou annulez avec Échap pour conserver l’original et son historique.

## Gemini privé (lancement local uniquement)

Dans l’éditeur local, sélectionnez une zone modifiable, décrivez le remplacement dans AI fill et lancez. Le service reçoit le contexte recadré et le masque ; le résultat se fond uniquement dans la sélection et s’annule en une étape. Annulez si nécessaire ; une réponse obsolète ne peut écraser un document modifié. Un exécuteur local authentifié avec quota est requis, inaccessible à l’éditeur public. N’envoyez pas d’images confidentielles sans autorisation.
