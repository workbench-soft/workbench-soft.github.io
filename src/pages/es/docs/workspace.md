---
layout: ../../../layouts/Guide.astro
title: Herramientas Workspace — Paint local e impresión
description: Inicia el editor local y usa pruebas y lotes de impresión separados en Windows.
---

## Paint local

En el workspace Windows configurado, actualiza para generar !Paint en la raíz o ejecuta `_run/paint.cmd`. El editor solo es accesible por loopback. Cierra la consola para detener el servidor. `_run/paint.cmd --online` abre el editor alojado. El relleno IA privado necesita un ejecutor autenticado; la reparación gratuita funciona en navegador. Consulta la [guía Paint](/es/docs/paint/).

## Print Mail

Print Test envía y registra una prueba. Print Rest envía las copias pendientes de pruebas registradas. Print All vuelve a imprimir deliberadamente todos los pedidos de hoy sin prueba. El progreso se registra por adjunto con el número de copias solicitado. Enviar un trabajo no demuestra impresión física. Revisa la impresora antes de repetir, especialmente Print All. Se requiere correo e impresora configurados.

## Calidad de los commits: formato y lint

El hook local compartido formatea los archivos preparados y después ejecuta
lint acotado cuando el repositorio fija el adaptador y lo declara en su tarea
lint: Ruff para Python, Oxlint para archivos compatibles de JavaScript y
TypeScript, ShellCheck para los archivos shell enumerados explícitamente en
la tarea lint de mise y markdownlint-cli2 para archivos `.md` y `.mdx`
preparados si la herramienta está fijada y declarada en esa tarea. Solo
comprueba rutas exactas, no aplica correcciones automáticas de lint y usa un
límite de tiempo. Los cambios mixtos de web y Markdown ejecutan ambas
comprobaciones pertinentes. Los adaptadores no compatibles permanecen en Main Checks.

Un ejecutor basado en un checkout de confianza permite que los agentes en la
nube con una shell autorizada usen las mismas herramientas de formato y lint
para rutas exactas. Solo debe usarse con configuración de repositorio de
confianza. Las sesiones que solo tienen un conector no pueden ejecutar
herramientas locales.

Los commits mediante la API de GitHub o la web siguen omitiendo el hook local.
Todavía no hay una operación de servidor para crear commits mediante API.
Main Checks y AutoHeal siguen siendo la protección para cambios directos por
API o web, adaptadores no compatibles y herramientas no disponibles. El lint
completo del proyecto, las pruebas y las condiciones de publicación permanecen
en main; la cobertura de todos los repositorios y la paridad con AutoHeal
siguen desplegándose.
