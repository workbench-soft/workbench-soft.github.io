---
layout: ../../../layouts/Guide.astro
title: Lumiere Player — navegación y reproducción
description: Series, audiolibros, búsqueda temporal y formatos en móvil, ordenador y TV.
---

[Catálogo](/apps/) · [Lumiere](/es/#lumiere-player)

## Controles de reproducción y más acciones

En Android, Google TV, LG webOS, Windows y macOS, abre … junto a los controles de reproducción. El menú solo muestra acciones que no están en la barra, incluso si esta se desplaza. Ciérralo con X, Atrás/Escape o pulsando fuera. Cuando la barra es personalizable, la selección de botones mueve acciones entre la barra y el menú; los saltos fijos de audiolibros no se repiten.

Con los controles de la película ocultos, pulsa OK en el mando o Intro para pausar o reanudar. El botón Atrás aparece en los controles al pausar. Úsalo o pulsa Atrás en el mando para volver a la lista.

En los ajustes de cada dispositivo elige un mínimo de 0, 1, 2, 5 o 10 minutos. Por defecto, un vídeo de 2 minutos exactos empieza desde el principio. Si dura más, puedes reanudarlo donde lo dejaste. También puedes avanzar en los vídeos cortos.

## Series y continuar viendo

En Android, Google TV, LG webOS y escritorio, la app agrupa el historial de reproducción por tipo de contenido. Con el filtro Todos, se abre primero el grupo con el elemento más reciente. Al abrir otro grupo, se cierra el anterior. Elige un tipo de contenido para ver sus elementos en una lista.

Abre una serie o temporada para ver episodios; la carpeta no inicia reproducción. Continuar agrupa el historial por serie y abre la última temporada vista, incluso tras acabar el último episodio. Elige un episodio explícitamente. Android/Google TV abre la temporada indexada o la carpeta reconocida de episodios reproducidos directamente; webOS y escritorio abren la carpeta. El historial antiguo de Android sin carpeta padre puede no resolverse. Películas y audiolibros reanudan normalmente. X y confirmación eliminan una entrada y reinician la posición guardada.

## Audiolibros

El libro actual tiene una tarjeta grande para reanudar. Ábrelo para ver capítulos: marcas integradas si existen, archivos en caso contrario. Elegir un capítulo lo inicia desde el principio. En Android y Google TV, las marcas detectadas con retraso actualizan la lista sin reiniciar la reproducción. En Android, Google TV, webOS y escritorio, seleccionar la única fila del capítulo actual no rebobina el libro.

La línea de tiempo del capítulo permite buscar solo dentro del capítulo actual; la barra del libro muestra únicamente el progreso total. webOS puede estimar duraciones de capítulos desconocidas. Los controles etiquetados saltan 5, 10 o 30 segundos hacia atrás o adelante, o cambian entre capítulos y libros. Cambiar de capítulo o libro pide confirmación; los saltos de tiempo son inmediatos.

## Búsqueda temporal sin alterar la imagen principal

Arrastra la barra o usa el mando. La película permanece a tamaño completo en su fotograma original; una vista previa independiente muestra el destino donde se admite. LG webOS muestra el tiempo objetivo para evitar un segundo decodificador nativo. Al terminar se realiza un solo salto y se restaura el estado anterior de reproducción o pausa.

## Sonido LG webOS

Si se distorsiona el sonido mientras avanza la imagen, prueba Audio → Resync audio. Solicita un salto pequeño sin cambiar pista, velocidad ni intención de reproducción. Se limita el trabajo de fondo y se intenta recuperación acotada de bloqueos confirmados del decodificador. No garantiza resolver un problema de hardware concreto.

## Formatos y archivos externos

Insignias de colores MP3, MKV, etc. complementan carátulas e indicadores en Android y escritorio/webOS. Android, Google TV, Windows y macOS al abrir desde otra aplicación encolan los archivos accesibles del mismo tipo de la carpeta desde el elegido. Si Android solo concede uno, se reproduce ese. LG webOS no admite apertura externa.

En Android, Lumiere se desplaza hasta la canción en el álbum o en la lista del artista. Si la canción no está en la biblioteca, muestra su carpeta en Dispositivos. Desde el Explorador o Finder, siempre abre la carpeta en Dispositivos.

Cambiar aplicaciones o bloquear Android ya no pausa el vídeo automáticamente. Pausa y salida explícitas funcionan normalmente. El sistema puede cerrar la actividad por falta de memoria.

En Android, la música y los audiolibros se pausan al detectar una grabación del micrófono. Se reanudan cuando terminan la grabación y la pérdida temporal del foco de audio, salvo que hayas pausado o detenido la reproducción. El reconocimiento que usa el formato mono de 16 kHz del detector compartido de palabras de activación depende del foco de audio. No se recopilan muestras de audio ni identidades de las aplicaciones que graban.

En la próxima versión, localizar la canción actual actualiza la lista de archivos si está desfasada. En iPhone, la pantalla Música también muestra una canción abierta fuera de la biblioteca y permite localizarla sin reiniciar la reproducción.

## Fondo de portada de los capítulos del audiolibro

Si el libro tiene portada, la lista de capítulos la muestra como fondo tenue detrás de las filas. La imagen permanece fija al cambiar de capítulo, no recibe el foco y se oculta si no se puede cargar. Si no hay portada, se mantiene el fondo habitual. Disponible en Android, Google TV, LG webOS y escritorio.
