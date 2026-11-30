# Protocolo de investigación · OKP en teléfonos

Versión 1 · 30 de noviembre de 2026 · [English](protocol.en.md)

Este protocolo se escribe **antes** de juntar los datos, para que el análisis no se acomode a los resultados.
Cualquier cambio posterior se anota en la sección 9 con su fecha.

## 1. Pregunta

¿Puede un sistema de búsqueda con fuentes (RAG) que funciona sin internet, en un teléfono común, **encontrar la
ficha correcta, callarse cuando no sabe y redactar a una velocidad usable**? ¿En qué teléfonos y navegadores
funciona hoy, y cómo cambia con el tiempo?

Es un estudio **prospectivo**: los teléfonos mejoran cada año y los de otros países ya pueden estar mejor. Se
repite la medición cada tres meses con el mismo método para ver la tendencia.

## 2. Diseño

Estudio de **observación**, abierto y colaborativo. Las personas eligen su teléfono, su navegador y su IA; nadie
las asigna al azar. Por eso los resultados **describen** qué funciona en cada caso, pero **no prueban causas**
(por ejemplo, un teléfono con más memoria también suele tener mejor placa de video).

Dos partes:

- **A. Teléfonos (en el campo).** Cada persona abre https://figueand.github.io/OKP/, prueba la app y toca
  «Contar cómo anduvo en mi teléfono». Copia el texto y lo pega en Reddit o en GitHub.
- **B. Búsqueda (en la computadora).** Cada paquete trae preguntas de prueba (`preguntas.jsonl`). Se mide con
  `scripts/busqueda.py`. El resultado no depende del teléfono: es el mismo cálculo.

## 3. Unidad de análisis

**El teléfono**, no el envío. Cada navegador guarda un número al azar (`id_prueba`). Si un mismo teléfono manda
varios resultados, cuenta **una vez** por cada IA (vale el último intento). Contar envíos repetidos como si
fueran teléfonos distintos inflaría los resultados (seudorreplicación).

En la parte B, la unidad es la **pregunta**, agrupada por paquete.

## 4. Qué se mide

Ver el detalle de cada columna en [datos/diccionario.md](datos/diccionario.md).

| Medida | Cómo se obtiene |
| --- | --- |
| Teléfono, sistema, navegador | El navegador lo informa (Chrome en Android da el modelo; Firefox no, la persona lo escribe) |
| Memoria y núcleos | `navigator.deviceMemory` (redondeado, máximo 8 GB) y `hardwareConcurrency` |
| Placa de video | WebGPU: marca, arquitectura y si soporta números de 16 bits (f16) |
| Carga de la IA | cargó bien · error · **traba** (la app se cerró en medio de la carga o la respuesta) |
| Velocidad | tokens por segundo y segundos hasta la primera palabra (WebLLM) |
| Respuestas ilegibles | cuántas cortó la app por texto roto |
| Búsqueda | milisegundos por pregunta |
| Acierto@3 | la ficha esperada está entre las 3 primeras |
| Silencio correcto | ante una pregunta ajena, la app dice que no tiene información |

## 5. Hipótesis y criterios fijados antes

- **H1 (descriptiva).** Proporción de teléfonos en que la IA carga bien, por modelo de IA y grupo de memoria
  (≤4 GB, 6 GB, ≥8 GB).
- **H2.** En los teléfonos en que carga, la velocidad mediana es de **5 tokens por segundo o más** (más o menos
  la velocidad de lectura en voz alta). Se informa la proporción de teléfonos que llega a ese umbral.
- **H3 (exploratoria).** La carga correcta se asocia con la memoria, el soporte de 16 bits, el navegador y la IA.
  Solo con **50 teléfonos o más** con IA.
- **H4.** En cada paquete, acierto@3 ≥ 90 % y silencio correcto ≥ 90 %.
- **H5 (fase 2).** Las respuestas redactadas por la IA son fieles a las fichas y citan bien. Lo evalúan dos
  personas por separado, sin saber qué IA respondió.

## 6. Análisis

Todo sale de `scripts/analizar.py`, que escribe `resultados/informe.md`.

- Proporciones con **intervalo de Wilson al 95 %** (sirve con pocos datos).
- Velocidad: mediana y rango intercuartil por teléfono.
- H3: regresión logística con ecuaciones de estimación generalizadas (GEE), agrupada por teléfono.
  Se informa como **asociación**, no como causa.
- Tendencia: lo mismo por trimestre y por versión de la app.
- Los datos que faltan no se inventan: se informan como «sin dato».
- Cuántos teléfonos hacen falta: con **100 teléfonos** una proporción se estima con ±10 puntos; con 30 por grupo
  de memoria, con ±17. Meta de la primera ronda: 100 teléfonos, al menos 30 por grupo.

## 7. Límites conocidos

- La muestra se elige sola (quien lee Reddit y tiene ganas de probar): no representa a toda la población.
- `deviceMemory` está redondeado y no pasa de 8 GB: no separa 8 de 12 GB.
- Firefox y Safari no dicen el modelo del teléfono.
- Las preguntas de prueba las escribió la misma persona que armó las fichas. Hacen falta preguntas de otras
  personas (sección 8).
- La IA en el navegador es más lenta que en una app nativa. Como comparación, se anotan a mano las mediciones con
  PocketPal (por ejemplo, Gemma 3 1B a 9,88 tokens/s en un Moto G de 8 GB).

## 8. Ética y datos personales

- No se juntan preguntas, respuestas, nombres, ubicación ni la dirección de internet.
- Nada se envía solo: la persona ve el texto y decide si lo publica.
- El número de prueba es al azar y no identifica a nadie.
- Los datos quedan públicos en este repositorio (CC BY 4.0).
- Antes de publicar el artículo, consultar si la revista pide aval de un comité de ética para datos de este tipo.

## 9. Cambios al protocolo

| Fecha | Cambio | Motivo |
| --- | --- | --- |
| 30 nov 2026 | Versión 1 | — |

## 10. Calendario

1. Diciembre de 2026: primera ronda (Reddit en español e inglés). Registrar este protocolo en OSF
   (https://osf.io) antes de mirar los datos.
2. Marzo, junio y septiembre de 2027: rondas siguientes, con la misma app o con cambios anotados.
3. Con 100 teléfonos: borrador del artículo y preprint (arXiv o OSF Preprints).
