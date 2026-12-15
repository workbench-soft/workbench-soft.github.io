---
layout: ../../../layouts/Guide.astro
title: Songfactory — catálogo y arte
description: Escucha tomas locales, sigue la producción y gestiona versiones de portadas.
---

## Escuchar tomas

Elige una toma en Song Catalog. El catálogo prefiere la biblioteca local configurada y actualiza el índice si falta un archivo. El descargador existente puede recuperar audio en las carpetas estándar; versiones antiguas usan la alternativa del catálogo. Descargador y servicio deben estar configurados.

## Producción

Ready, In work, Upscaled y Released filtran canciones. Released significa publicada, no solo enviada a moderación. Insignias independientes marcan tempo, portada, vídeo y explicación de letras.

## Portadas y logotipos

En Art & Video de canción o álbum, elige proveedor, modelo, fuente, referencias y petición de modificación. Compara borrador y versiones intermedias, amplía si quieres y aplica la elegida. La publicación usa la portada aprobada. Elige la banda del logo por separado del artista, sube el logo, revisa y confirma el reemplazo. El texto generado es aproximado y no identifica fuentes automáticamente.

## Proveedores IA de texto

En Catalog Settings elige Claude Code (predeterminado), OpenAI Codex CLI con sesión iniciada u OpenRouter para tareas estructuradas compatibles. OpenRouter requiere credenciales del servidor y permite elegir modelo; Codex requiere inicio de sesión local. El navegador recuerda la elección y no cambia silenciosamente de proveedor. Las imágenes tienen controles propios.

## Cuentas

Settings → Google accounts abre el inicio de sesión en el navegador compartido. Actualiza, elige una cuenta vinculada y Gemini o Flow. Disconnect elimina el vínculo local. Si la cuenta no está disponible, la generación explícita se detiene en vez de cambiar de identidad. Requiere servicio compatible autenticado; no se vinculan cuentas automáticamente.

## Composición y revisión de letras

**Nueva canción** parte de una idea o un relato breve. Se puede indicar idioma, rima, ritmo, estructura, notas y una canción de referencia opcional. Su idioma, secciones y significado orientan la escritura, pero no se copian sus letras. El borrador incluye título, letra, revisión y sonido sugerido. Write again crea otro borrador.

**Biblioteca de estilos** permite usar el sonido de otra canción del catálogo, un estilo guardado con nombre o uno nuevo propuesto a partir de la letra. Los estilos guardados muestran su uso y canciones asociadas. La canción se guarda como borrador; los créditos de Suno solo se consumen al pulsar Make new takes.

**Revisión de letras** agrupa hallazgos por categoría y gravedad. Errores y avisos tienen etiquetas y marcas distintas. Los filtros conservan el borrador y el foco del teclado; Go to line selecciona las palabras exactas. Las explicaciones cambian entre ruso e inglés. Los informes antiguos sin datos bilingües se identifican como antiguos.

**Check all** vuelve a revisar informes ausentes o desactualizados, empezando por las canciones más recientes. Tras detenerse o reiniciarse, continúa donde quedó y omite las canciones terminadas. Cada ejecución registra canciones descubiertas, aptas, omitidas, revisadas, fallidas y obsoletas. Si una cuenta cierra sesión, solo se detiene su trabajador; los demás pueden continuar.


## Patrones del catálogo y lista de términos que evitar

Patterns cuenta sin IA palabras, comienzos de versos, títulos y frases repetidos, además de canciones con más de un 60 % de similitud. Las revisiones bilingües guardadas añaden pares de rima presentes en al menos tres canciones de un idioma, motivos, estados de ánimo y las diez canciones con menor puntuación total. Count again actualiza el informe. Los nuevos borradores y correcciones reciben una lista de hasta 40 palabras, rimas y frases sobreutilizados. Las canciones antiguas deben revisarse otra vez para aportar datos a las estadísticas.
