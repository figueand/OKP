# OKP · resultados / results

Generado por `scripts/analizar.py`. No editar a mano / generated, do not edit.

_Resultados del autor (no se suman, protocolo sección 6): 4._

## 1. Muestra / Sample

Instalaciones (teléfono + navegador) / installations: **0** · modelos de teléfono conocidos / known phone models: **0** · con algún intento de IA / with an AI attempt: **0** · envíos / submissions: 0


**Sistema / OS**

_Sin datos todavía / No data yet._


**Navegador / Browser**

_Sin datos todavía / No data yet._


**Memoria / RAM**

_Sin datos todavía / No data yet._


## 2. ¿Arranca la IA? / Does the AI load? (H1)

Proporción de instalaciones en que la IA cargó bien **en el primer intento** (principal) y en el último (secundario), con intervalo de Wilson al 95 %. «Interrumpida» = la app se cerró durante la carga o la respuesta. Sensibilidad: sin las interrumpidas con la pestaña oculta. Las fallas son un mínimo: quien tuvo problemas puede no haber reportado.

_Sin datos todavía / No data yet._


_Sin datos todavía / No data yet._


## 3. Velocidad / Speed (H2)

**Prueba estándar** (mismo pedido, 128 tokens): proporción de instalaciones que llegan a 3, 5 (criterio) y 10 tokens/s.

_Sin datos todavía / No data yet._


Secundario: preguntas libres (no comparables entre personas). Mediana y rango intercuartil.

_Sin datos todavía / No data yet._


## 4. Modelo exploratorio / Exploratory model (H3)

_Se corre con 50 teléfonos o más (hoy: 0)._


## 5. En el tiempo / Over time (prospectivo)


_Sin datos todavía / No data yet._


## 6. Búsqueda / Retrieval (H4)

Última corrida: 2026-11-30 (commit 06caa25).


| Paquete               |   Umbral | Acierto@3 / hit@3   | Silencio correcto / correct abstention   |
|:----------------------|---------:|:--------------------|:-----------------------------------------|
| agua-y-emergencias    |     0.84 | 96% (80%–99%), n=24 | 100% (65%–100%), n=7                     |
| entrenamiento-general |     0.82 | 96% (80%–99%), n=24 | 100% (65%–100%), n=7                     |
| montana-y-senderismo  |     0.82 | 92% (74%–98%), n=24 | 71% (36%–92%), n=7                       |
| mountain-and-hiking   |     0.82 | 92% (74%–98%), n=24 | 43% (16%–75%), n=7                       |
| water-and-emergencies |     0.83 | 96% (80%–99%), n=24 | 100% (65%–100%), n=7                     |


![Similitud por paquete](busqueda.png)
