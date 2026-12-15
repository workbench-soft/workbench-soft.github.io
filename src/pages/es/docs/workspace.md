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

Los commits locales de Git ya usan un hook pre-commit común para los archivos preparados, con la versión y configuración del formateador fijadas en cada repositorio. Los commits mediante la API de GitHub o la web no ejecutan ese hook.

Se está incorporando una operación común de commit mediante API que formatea los archivos modificados antes del commit. El mismo disparador ejecutará las reglas de lint aplicables, usará solo correcciones seguras autorizadas y volverá a formatear y comprobar. Los demás diagnósticos se devuelven al agente autor. No se modifican archivos ajenos ni se verifica todo el proyecto antes de cada commit.

Main Checks y AutoHeal siguen siendo la protección para cambios directos mediante API o web y herramientas no disponibles. El lint completo, las pruebas y las condiciones de publicación permanecen en main, sin espera por CI opcional de PR. El hook local existe; la integración cloud, el lint acotado y la cobertura de todos los clientes siguen en desarrollo.
