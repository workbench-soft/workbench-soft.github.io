---
layout: ../../../layouts/Guide.astro
title: 'Taller espacial de Kinetic'
description: 'Construye y prueba máquinas en un espacio 3D real con planos de trabajo, trazos espaciales y dispositivos de señal.'
---

Elige **Free workshop 3D** para construir en un mundo espacial real. Los proyectos 2D conservan su física plana.

## Dibujar un trazo espacial

Elige una pieza compatible, como un canal o una viga, y el plano XY, XZ o YZ. Coloca el primer punto en una superficie visible, un conector o un plano explícito y añade puntos. Puedes cambiar de plano desde el último nodo, ajustar profundidad, introducir coordenadas o encajar el extremo en un conector.

La vista previa usa la misma geometría que el colisionador físico. Marca giros bruscos, autointersecciones y radios insuficientes antes de confirmar. Enter o **Done** confirma el trazo como una sola acción deshacible. Backspace quita el último punto; Escape cancela. Orbitar la cámara conserva el borrador. Las vistas superior, frontal y lateral ayudan a alinear.

## Señales espaciales

Pulse envía HIGH confirmado por el servidor durante seis ticks (0,1 segundos) y vuelve a LOW. Durante Pause, la pulsación queda en cola. Reset borra los pulsos pendientes. Un pestillo SET/RESET puede mantener el efecto. Los temporizadores y snapshots compatibles conservan señales en curso durante la recuperación.

El inspector muestra la salida confirmada por el servidor. Se rechazan revisiones obsoletas y errores de almacenamiento.

## Límites

No todas las piezas tienen colisionador espacial. El catálogo 3D solo muestra piezas compatibles; otros mecanismos siguen planificados o disponibles en 2D. Tacto, accesibilidad, rendimiento móvil y pruebas humanas siguen siendo criterios separados.
