---
layout: ../../../layouts/Guide.astro
title: Paint Studio — guía
description: Dibuja, retoca, edita capas y mejora imágenes localmente con IA.
---

[Abrir Workbench Paint](/paint/).

## Dibujo y retoque

Abre una imagen o un lienzo vacío. Elige pincel, lápiz, borrador, línea, rectángulo, elipse o flecha y ajusta las propiedades. Para el tampón de clonar, mantén Alt (Option en Mac), pulsa el origen y pinta en el destino. El círculo de origen sigue el desplazamiento; el suavizado difumina los bordes. Shift limita los trazos a ocho direcciones, líneas a 45 grados y crea cuadrados o círculos. Ctrl (Command) dibuja desde el centro. **Texto** (T) admite varias líneas, fuente, tamaño, color, opacidad, negrita y cursiva.

## Retoque

El grupo Retoque reúne Dedo, Pincel corrector puntual, Pincel corrector, Tampón de clonar, Suavizado, Sobreexponer y Subexponer. **Tamaño**, Intensidad y **Difuminado** ajustan cada trazo. Con intensidad 0 %, la imagen no cambia.

- **Pincel corrector puntual** toca o pinta sobre una pequeña imperfección, y Paint la rellena con los píxeles de alrededor.
- **Pincel corrector y Tampón de clonar** pulsa **Fijar origen** y toca el origen, o haz clic en él con Alt (Option en Mac). Después pinta sobre la zona que quieres corregir. Alineado mantiene la distancia al origen de un trazo a otro con el Pincel corrector.
- **Dedo, Suavizado, Sobreexponer y Subexponer** arrastra para mezclar colores, suavizar la textura fina, aclarar u oscurecer. Rango limita Sobreexponer y Subexponer a las sombras, los tonos medios o las iluminaciones.

Cada trazo se deshace en un solo paso. Las herramientas funcionan con ratón, lápiz o dedo, y los botones responden a Tab, Intro y Espacio.

## Selección y transformación

Usa rectángulo, elipse, varita mágica o selección inteligente de primer plano/fondo por color. Reemplaza, añade o resta; con la varita, Shift añade y Alt resta. Extrae píxeles seleccionados a otra capa, muévelos y redimensiona con los tiradores de esquina. Shift conserva proporciones; Ctrl/Command escala desde el centro. La selección no reconoce objetos semánticamente. El texto rasterizado sigue siendo píxeles; crea una capa de texto para escribir. No hay OCR ni identificación automática de tipografías.

## Selección inteligente y atajos de teclado

La selección inteligente puede reconocer un objeto o seleccionar los píxeles del primer plano. Tras una selección correcta, Paint activa **Mover** automáticamente para que puedas arrastrar el resultado directamente. Se selecciona y habilita el movimiento de una capa de objeto existente que no esté bloqueada; si está bloqueada, permanece seleccionada y se indica que primero hay que desbloquearla.

El botón **?** de la esquina inferior derecha abre sobre el editor una ayuda no modal de atajos. Enumera teclas de herramientas, comandos de edición, navegación del lienzo, modificadores de selección y las indicaciones de la herramienta actual. Escape la cierra y devuelve el foco al botón de ayuda; pulsar fuera también la cierra. La ayuda está separada del panel de propiedades y no reduce el espacio de trabajo.

## Capas y navegación

Elige capa activa, orden, visibilidad, bloqueo, opacidad y mezcla. Deshacer y rehacer restauran el historial. Guardar proyecto conserva capas, exportar aplana el resultado visible. Desplaza desde el espacio vacío, con Espacio o botón central. La rueda amplía alrededor del puntero o desplaza según el ajuste. Ajustar, tamaño real, gesto de dos dedos y flechas de la herramienta Mano modifican la vista, no la resolución.

Al abrir una foto aparece un indicador de carga. El editor local abre imágenes con su resolución original de hasta 50 megapíxeles y 16 384 píxeles por lado si el navegador dispone de memoria suficiente, incluidos los JPEG de la Nikon D850 (8256 × 5504). El formato Nikon RAW (NEF) no es compatible; las salas compartidas mantienen sus límites anteriores.

## Efecto miniatura

Selecciona una capa ráster visible y desbloqueada en un proyecto local. Abre **Efecto miniatura** en la barra lateral. Ajusta el desenfoque y la franja nítida en la vista previa. Borra la selección antes de abrir el efecto.

## Licuar

Selecciona una capa rasterizada visible y desbloqueada en un proyecto local y abre **Licuar** en el grupo Retoque o en la barra lateral. Elige **Empujar**, **Contraer**, **Inflar** o **Restaurar**, ajusta el tamaño, la intensidad y el borde del pincel y arrastra sobre la vista previa. **Mostrar original** compara el resultado con la capa. **Aplicar** cambia la capa en un solo paso que puedes deshacer y **Cancelar** la deja igual.

Con el foco en la vista previa, las flechas mueven el pincel y con Mayús avanza más. Espacio inicia y termina un trazo, Escape lo descarta. Más, menos y cero cambian el zoom y ajustan la imagen. Licuar todavía no funciona en salas compartidas.

## Corrección de color automática

Abre la corrección de color y elige **Corrección de color automática profesional**. Auto muestra los valores propuestos y puede conservar la exposición para mantener una iluminación intencionalmente clara u oscura. Compara el antes y el después y ajusta los valores antes de aplicarlos.

## Exportación

**Exportar** o Ctrl/Command+S abre la exportación PNG, JPEG o WebP. Elige dimensiones o preajuste, proporciones, calidad y fondo. JPEG no conserva transparencia. Guarda aparte el proyecto editable.

## Reparación local y eliminación de objetos

Selecciona la zona en una capa editable y elige **Rellenar selección con IA**. **Reparación local (suave, gratis)** reconstruye fondos lisos; **Reparación local (textura, gratis)** busca textura cercana y recurre al modo liso si es necesario. Ajusta la mezcla de bordes. Ambos procesan en el navegador sin subir imágenes, cuentas ni descargar modelos. No interpretan instrucciones de texto ni garantizan reconstrucción semántica. Deshacer restaura el original.

## Ampliación con IA

Elige **Ampliar con IA**, un modelo Real-ESRGAN para fotos, animación o vídeo y el factor disponible 2× o 4×. El modelo se descarga al usarlo por primera vez y se ejecuta localmente en un worker mediante WebGPU o CPU. Las imágenes grandes requieren tiempo y memoria. **Ver el original** compara; **Guardar PNG** guarda; **Abrir como imagen nueva** sustituye explícitamente el documento por una imagen aplanada. Generar o guardar la vista previa no cambia las capas originales. La IA puede inventar detalles; comprueba el resultado.

## Guardado

**Guardar proyecto** conserva el documento editable y marca su revisión como guardada. Exportar no guarda el proyecto. Al abrir, sustituir, crear o salir pueden aparecer avisos de cambios sin guardar.

Para continuar después de cerrar o recargar Paint, abre **Archivos recientes** en la barra de herramientas y selecciona tu proyecto. Si la recuperación local estaba activada, Paint abre la última copia de recuperación guardada en ese perfil del navegador, con el historial de edición que se guardó en ella. Descarga un archivo con **Guardar proyecto** para guardar una copia aparte o abrir el proyecto en otro navegador.

Genera primero una vista previa del área seleccionada antes y después. Aplica la reparación o cancela con Escape para conservar el original y su historial.

## Gemini privado (solo lanzador local)

En el editor local selecciona la zona editable, describe el reemplazo en AI fill y envíalo. El servicio recibe contexto recortado y máscara; mezcla solo en la selección y permite deshacer en un paso. Cancela si es necesario; una respuesta obsoleta no sobrescribe un documento modificado. Hace falta un ejecutor local autenticado con cuota, inaccesible al editor público. No envíes imágenes confidenciales sin permiso.
