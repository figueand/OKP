# Protocolo de investigación · OKP en teléfonos

Versión 1.3 · 20 de diciembre de 2026 · [English](protocol.en.md)

**Prerregistrado en OSF:** https://osf.io/5rncj (30 nov 2026, versión 1.1, release v0.3.0; los cambios posteriores están en la sección 9)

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
  «Contar cómo anduvo en mi teléfono». Lo manda con «Enviar» (sin cuenta, a una base abierta) o copia el texto y lo pega en Reddit o en GitHub.
- **B. Búsqueda (en la computadora).** Cada paquete trae preguntas de prueba (`preguntas.jsonl`). Se mide con
  `scripts/busqueda.py`. El resultado no depende del teléfono: es el mismo cálculo.

## 3. Unidad de análisis

**La instalación** (teléfono + navegador), no el envío. Cada navegador guarda un número al azar (`id_prueba`): un
mismo teléfono con dos navegadores cuenta como dos instalaciones, y se informa además cuántos modelos de teléfono
distintos hay. Si una instalación manda varios resultados, cuenta **una vez** por cada IA. Contar envíos repetidos
como si fueran distintos inflaría los resultados (seudorreplicación).

En la parte B, la unidad es la **pregunta**, agrupada por paquete.

## 4. Qué se mide

Ver el detalle de cada columna en [datos/diccionario.md](datos/diccionario.md).

| Medida | Cómo se obtiene |
| --- | --- |
| Teléfono, sistema, navegador | El navegador lo informa (Chrome en Android da el modelo; Firefox no, la persona lo escribe) |
| Memoria y núcleos | `navigator.deviceMemory` (redondeado, máximo 8 GB) y `hardwareConcurrency` |
| Placa de video | WebGPU: marca, arquitectura y si soporta números de 16 bits (f16) |
| Carga de la IA | cargó bien · error · **interrumpida** (la app se cerró en medio de la carga o la respuesta), con el resultado del **primer intento**, la cantidad de intentos y si la pestaña quedó oculta |
| Velocidad (principal) | **prueba estándar**: el mismo pedido y exactamente 128 tokens de salida en todos los teléfonos; tokens por segundo y segundos hasta la primera palabra (WebLLM) |
| Velocidad (secundaria) | lo mismo en las preguntas libres de la persona (no comparable entre personas) |
| Batería | nivel y si está cargando (si el navegador lo informa) |
| Preparación (covariable) | lo que la persona dice que hizo antes de cargar la IA: reinició el teléfono, cerró las otras apps, apagó el ahorro de batería; y el espacio libre para la app. La app ofrece borrar las IA descargadas que no se usan |
| Respuestas ilegibles | cuántas cortó la app por texto roto |
| Búsqueda | milisegundos por pregunta |
| Acierto@3 | la ficha esperada está entre las 3 primeras |
| Silencio correcto | ante una pregunta ajena, la app dice que no tiene información |

## 5. Hipótesis y criterios fijados antes

- **H1 (descriptiva).** Proporción de instalaciones en que la IA carga bien **en el primer intento** (principal) y
  en el último (secundario), por modelo de IA y grupo de memoria (≤4 GB, 6 GB, ≥8 GB).
- **H2.** En la prueba estándar, la velocidad mediana es de **5 tokens por segundo o más**. Fundamento: la lectura
  en silencio ronda 240 palabras por minuto (Brysbaert, 2019) y en español cada palabra son 1,3 a 1,6 tokens, o sea
  unos 5–6 tokens por segundo. Se informa la proporción que llega a 3, 5 y 10 tokens por segundo.
- **H3 (exploratoria).** La carga correcta se asocia con la memoria, el soporte de 16 bits, el navegador y la IA.
  Solo con **50 teléfonos o más** con IA.
- **H4.** En cada paquete, acierto@3 ≥ 90 % y silencio correcto ≥ 90 %, con preguntas **nuevas**: al menos 50 por
  paquete, 20 % ajenas al tema, escritas por personas que no armaron las fichas y juntadas antes de mirarlas. Los
  umbrales quedan fijos al registrar (commit del registro). Las 31 preguntas piloto por paquete no cuentan como
  confirmación.
- **H5 (fase 2).** Las respuestas redactadas por la IA son fieles a las fichas y citan bien. Lo evalúan dos
  personas por separado, sin saber qué IA respondió.

## 6. Análisis

Todo sale de `scripts/analizar.py`, que escribe `resultados/informe.md`.

- Proporciones con **intervalo de Wilson al 95 %** (sirve con pocos datos).
- Velocidad: mediana y rango intercuartil por teléfono.
- H3: regresión logística con ecuaciones de estimación generalizadas (GEE), agrupada por teléfono.
  Se informa como **asociación**, no como causa.
- Análisis de sensibilidad de H1: sin las cargas interrumpidas en que la pestaña quedó oculta.
- Tendencia: por trimestre, **solo dentro del mismo modelo exacto** y la misma versión del motor; si cambian, se
  anota y se compara aparte.
- Los subgrupos son descriptivos y no se corrigen por comparaciones múltiples; solo H2 y H4 tienen criterio.
- Antes de cada ronda se verifica que la búsqueda de la app (JavaScript) y la de Python devuelvan las mismas 3
  fichas en las preguntas de prueba.
- Los datos que faltan no se inventan: se informan como «sin dato».
- Cuántos teléfonos hacen falta: con **100 teléfonos** una proporción se estima con ±10 puntos; con 30 por grupo
  de memoria, con ±17. Meta de la primera ronda: 100 teléfonos, al menos 30 por grupo.

## 7. Límites conocidos

- La muestra se elige sola (quien lee Reddit y tiene ganas de probar): no representa a toda la población.
- Quien tuvo una mala experiencia puede no reportar: la tasa de fallas medida es un **mínimo**, y no se sabe
  cuántas personas probaron sin reportar.
- Calor, ahorro de batería y apps abiertas cambian la velocidad y no se controlan (se anota la batería).
- `deviceMemory` está redondeado y no pasa de 8 GB: no separa 8 de 12 GB.
- Firefox y Safari no dicen el modelo del teléfono.
- Las preguntas de prueba las escribió la misma persona que armó las fichas. Hacen falta preguntas de otras
  personas (sección 8).
- La IA en el navegador es más lenta que en una app nativa. Como comparación, se anotan a mano las mediciones con
  PocketPal (por ejemplo, Gemma 3 1B a 9,88 tokens/s en un Moto G de 8 GB).

## 8. Ética y datos personales

- No se juntan preguntas, respuestas, nombres, ubicación ni la dirección de internet.
- De los comentarios de Reddit se guarda **solo el bloque del resultado**, sin el nombre de usuario ni el resto del
  comentario.
- Nada se envía solo: la persona ve el texto y decide si lo publica.
- El número de prueba es al azar y no identifica a nadie.
- Los datos quedan públicos en este repositorio (CC BY 4.0).
- Antes de publicar el artículo, consultar si la revista pide aval de un comité de ética para datos de este tipo.

## 9. Cambios al protocolo

| Fecha | Cambio | Motivo |
| --- | --- | --- |
| 30 nov 2026 | Versión 1 | — |
| 30 nov 2026 | Versión 1.1, antes del registro: instalación como unidad, primer intento, «interrumpida», prueba estándar, batería, preguntas externas para H4, privacidad de Reddit | Revisión previa ([revision-previa.md](revision-previa.md)) |
| 30 nov 2026 | Versión 1.2, **después** del registro y **antes** de cualquier dato: se agrega la preparación del teléfono como covariable (no cambia hipótesis, medidas principales ni análisis). Análisis exploratorio agregado: H1 y H2 según la preparación | Reducir el ruido de la memoria ocupada por otras apps |
| 30 nov 2026 | Cambio de la app (no del protocolo): a la IA se le mandan 2 fichas en vez de 3, sin la dirección web de la fuente, y la ventana de contexto baja de 4096 a 2048 tokens. Los resultados se separan por versión de la app | El primer resultado (del autor, Moto G77) se trabó en la primera respuesta de la IA |
| 30 nov 2026 | Cambio de la app: si la IA dice «no tengo información» pero la búsqueda encontró fichas, se muestra la ficha y se cuenta como «negativa falsa» en el reporte (dato descriptivo para H5) | En el Moto G77, Llama 3.2 1B respondió así dos veces con la ficha correcta en el pedido |
| 30 nov 2026 | Cambio de la app: a la IA le llegan **fichas cortas** (cada parte hasta 45 palabras, sin la línea de fuente). Si el teléfono ya midió una lectura del pedido menor a 20 tokens/s, va 1 sola ficha y solo las reglas básicas. Se registra la velocidad de lectura de cada respuesta | En el Moto G77 con Qwen 2.5 1.5B la lectura fue de 7,4 tokens/s y la primera palabra tardó 165 s; idea del autor: fichas para modelos más precarios |
| 20 dic 2026 | Cambio de la app (no de hipótesis, medidas ni análisis), **antes** de cualquier resultado de otra persona: botón «Enviar» sin cuenta. Manda el mismo texto a una base abierta (Firestore `okp-resultados`, lectura pública, sin cambios ni borrado). Se agrega «app» como canal de llegada; los resultados se informan también por canal | A los 20 días no había llegado ningún resultado externo: pedir cuenta de GitHub era una barrera |
| 20 dic 2026 | Para la Etapa 1 de PCI Registered Reports (`articulo/pci-rr-stage1.md`), antes de cualquier dato externo y de cualquier pregunta externa: (1) clases de memoria ≤2, 4 y 8 GB según el navegador (`deviceMemory` solo da potencias de 2: el grupo «6 GB» era imposible); (2) H2 se decide por modelo, con mediana y bootstrap al 95 % (apoyada si el límite inferior ≥5 tokens/s; no apoyada si el superior <5; si no, no concluyente) y al menos 30 instalaciones por modelo; (3) H4 confirmatoria en 4 paquetes (agua y montaña, en español e inglés) con 50 preguntas del tema y 30 ajenas por paquete (con 10 ajenas la hipótesis no se podía decidir); apoyada si la estimación ≥90 % y el límite inferior de Wilson ≥80 %, no apoyada si el superior <90 %; (4) la muestra confirmatoria cierra con 100 instalaciones con intento de IA o a los 6 meses de la aceptación en principio; las rondas trimestrales siguientes son descriptivas; (5) GEE agrupada por instalación, como ya hacía el código; (6) el autor no abre ni analiza resultados de otras personas hasta la aceptación en principio. Los umbrales de las hipótesis no cambian. `analizar.py` implementa estas reglas | Formato Registered Report (reglas de decisión explícitas, control de sesgo) y revisión de coherencia antes de enviar |
| 20 dic 2026 | Después de leer las reglas de PCI RR, antes de cualquier dato externo: la app dice antes de enviar que el resultado es público y que se manda solo con 18 años o más; el manuscrito agrega ética (revisión o exención de un comité independiente antes de analizar), factibilidad, nivel de control de sesgo 4 y declaración de uso de IA | Reglas de PCI RR para investigadores independientes |

## 10. Calendario

1. Diciembre de 2026: primera ronda (Reddit en español e inglés). Registrar este protocolo en OSF
   (https://osf.io) antes de mirar los datos.
2. Marzo, junio y septiembre de 2027: rondas siguientes, con la misma app o con cambios anotados.
3. Con 100 teléfonos: borrador del artículo y preprint (arXiv o OSF Preprints).
