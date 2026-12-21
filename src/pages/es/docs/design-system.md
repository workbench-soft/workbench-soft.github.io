---
layout: ../../../layouts/Guide.astro
title: Sistema de diseño de Workbench Soft
description: Reglas, tokens y componentes comunes para la web, Android, iOS, TV y escritorio.
---

[Documentación](/es/docs/) · [Catálogo de aplicaciones](/apps/)

Las aplicaciones de Workbench Soft comparten reglas de espaciado, tipografía, color, zonas táctiles y comportamiento de los componentes.

[Explorar el catálogo de diseño](/es/docs/design-system/catalog/)

## Qué incluye

- **Reglas.** Los controles independientes guardan al menos 8 px de separación. Las zonas táctiles miden 44 px, o 48 dp en Android. El foco del teclado debe verse, el contraste sigue WCAG 2.2 AA y el diseño admite traducciones largas y texto grande.
- **Tokens.** El formato [DTCG 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) distingue valores básicos, roles semánticos y valores de componentes.
- **Temas.** Cada producto puede asignar su paleta a los roles de color comunes. Lumiere Player usa `lumiereDark`, con dorado sobre un fondo casi negro. Todos los temas pasan las mismas comprobaciones de contraste.
- **Guía.** Explica cómo elegir componentes, contenedores, tokens y tamaños. Los elementos menos relacionados llevan más separación. Los cuadros modales se reservan para decisiones que impiden seguir.
- **Generadores.** Producen variables CSS, constantes TypeScript, recursos Android en dp y sp, y constantes Kotlin y Swift. Cada salida indica la revisión de origen y una suma de comprobación.

El generador ya produce una instantánea versionada para el catálogo público. Incluye valores de tokens, pautas de accesibilidad, el estado de cada variante por plataforma y la API publicada de React.

## Cómo se integra

1. Sincroniza las reglas, la guía y los archivos necesarios en `design/vendor/wbs/`.
2. Importa el CSS en la raíz y elige el tema con `data-wbs-theme`. Android incorpora los recursos y Kotlin. iOS usa Swift con Dynamic Type.
3. Comprueba los archivos sin conexión con el manifiesto. Una edición manual, un archivo ausente o un token local adicional detiene la compilación. Una segunda comprobación falla si un archivo gana un color crudo, como un código hex, en lugar de un rol de color; los archivos antiguos solo pueden perder los suyos. Los colores de datos y el arte de marca, como un color por tipo de archivo o un degradado del logotipo, pueden figurar como excepciones con un motivo escrito.
4. Migra las pantallas poco a poco. Primero transfiere los valores idénticos y compara capturas para cada cambio visible.

## Cambios y adopción

Los cambios de reglas o tokens actualizan la guía y esta página. Cada aplicación sincroniza y comprueba la nueva revisión antes de publicarla. Lumiere Player es el piloto en la web, TV y Android. Después llegan el resto de aplicaciones web, las nativas, los sitios y las herramientas.
