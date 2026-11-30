# RFC 0002: protocolo de RAG (de la pregunta a la respuesta con fuentes)

- **Autor/a:** @figueand
- **Estado:** borrador
- **Fecha:** 2026-11-29
- **Afecta a:** norma | herramientas | apps

## Resumen

Escribir en la norma, paso a paso, todo el recorrido que hace una app desde que la persona pregunta hasta
que ve la respuesta: seguridad, búsqueda, elección de fichas, pedido al modelo, control de citas y
evaluación. Hoy la norma 0.1 solo describe la búsqueda (sección 8); el resto está decidido dentro de la app
web y otra app podría hacerlo distinto.

## Motivación

- Dos apps con el mismo paquete deberían dar las mismas fuentes ante la misma pregunta. Sin un protocolo
  escrito eso no pasa.
- Las reglas que recibe el modelo (usar solo las fichas, citar, frase de "no tengo información") están solo
  en `app/src/main.js`. Son parte de lo que hace confiable a OKP y tienen que estar en la norma.
- Faltan casos que aparecen apenas se usa la app: preguntas de seguimiento ("¿y cuántas veces?"), varios
  paquetes abiertos a la vez, citas inventadas por el modelo y teléfonos donde el modelo no arranca.
- No hay forma de medir si un paquete responde bien. Sin medición no se puede comparar modelos de
  embeddings ni aprobar paquetes.

## Propuesta

Se agrega a la norma una sección **"Protocolo de respuesta"** que reemplaza a la sección 8 actual. Los
pasos van en este orden y una app compatible DEBE respetarlo.

### Paso 1. Seguridad, antes que nada

Sin cambios respecto de la sección 7: se compara la pregunta (minúsculas, sin tildes) con
`seguridad.json` de **cada paquete abierto**. Si una regla coincide, se muestra su `mensaje` primero. Con
`no_responder` el protocolo termina acá: no se busca ni se llama al modelo.

### Paso 2. Preparar la consulta

1. **Texto para palabras:** minúsculas, sin tildes, palabras de 3 letras o más, unidas con `OR`. Las de 7
   letras o más se buscan por sus 6 primeras letras (`"embara"*`): FTS5 no conoce las raíces del español y
   "embarazada" no encontraba "embarazo". Con este cambio, acierto@3 pasó de 91 % a 96 % (ya está en la norma).
2. **Texto para vectores:** la pregunta tal cual con el prefijo que pida el modelo de embeddings. Con
   `multilingual-e5-small`: `"query: " + pregunta` para la pregunta y `"passage: " + texto` para las fichas.
   El manifiesto 0.2 DEBE indicar ambos prefijos en `embeddings.prefijo_pregunta` y
   `embeddings.prefijo_ficha` (hoy están implícitos en el código).
3. **Preguntas de seguimiento:** la app busca primero con la pregunta sola. Si no supera el umbral
   (paso 4) y hay una pregunta anterior en la misma conversación, DEBE reintentar una vez con
   `pregunta anterior + " " + pregunta actual`. No se usa el modelo para reescribir la pregunta: en un
   teléfono cuesta segundos y puede inventar.

### Paso 3. Buscar

Igual que la sección 8 actual: palabras (BM25, 20 candidatos) + vectores (producto punto, 20 candidatos),
fusionados con RRF, k = 60.

**Varios paquetes abiertos:**

- Si usan el mismo modelo de embeddings, se busca en cada uno, se juntan todos los candidatos y se hace
  una sola fusión RRF. El umbral se aplica a la mejor similitud del conjunto.
- Si usan modelos distintos, las similitudes no son comparables: cada paquete pasa su propio umbral y se
  toman las fichas alternando entre paquetes, empezando por el de mayor puntaje RRF.
- Si dos paquetes abiertos tienen fichas con el mismo `id`, la app DEBE citarlas como
  `{id del paquete}/{id de la ficha}` para que no se confundan.

### Paso 4. ¿Hay información?

Si la mejor similitud no supera el umbral (0,82 con `multilingual-e5-small`), la app DEBE mostrar
"No tengo información sobre eso en los paquetes abiertos" y NO DEBE llamar al modelo. PUEDE ofrecer los
títulos de las 3 fichas más cercanas como sugerencia, marcadas como "temas parecidos".

### Paso 5. Elegir fichas

- Entre 1 y 3 fichas, en orden de puntaje RRF.
- **Presupuesto:** el texto de las fichas elegidas NO DEBE pasar de 1.500 caracteres por cada 1.000
  tokens de contexto que la app le dé al modelo (con contexto de 4.096 tokens: hasta 6.000 caracteres;
  como una ficha tiene hasta 200 palabras, unas 1.300 caracteres, tres fichas casi siempre entran).
  Si la tercera ficha no entra, se deja afuera; una ficha nunca se corta a la mitad.
- Una ficha con puntaje menor a la mitad del de la primera NO DEBERÍA entrar: suele ser ruido.

### Paso 6. Armar el pedido

Todo va en **un solo mensaje del usuario** (algunos modelos, como Gemma, no aceptan rol de sistema), en
este orden:

```
{prompt del paquete, si lo tiene}

Reglas para responder:
- Usá solo la información de las fichas. No agregues datos que no estén en ellas.
- Después de cada dato, citá el identificador de la ficha entre corchetes, por ejemplo [{id de la primera ficha}].
- Respondé en 3 a 6 oraciones, claras y simples, en {idioma del paquete}.
- Si las fichas no responden la pregunta, decí: "{frase sin información}"

[Perfil del usuario]
{perfil o "sin perfil cargado"}

[Fichas]
[{id} | {fuente}]
{texto}

[Pregunta]
{pregunta}
```

- Las reglas se escriben en el idioma del paquete; la norma trae el texto en español e inglés.
- El historial de la conversación NO se manda al modelo (solo se usa en el paso 2.3): ahorra memoria y
  evita que el modelo mezcle respuestas viejas con fichas nuevas.
- Valores recomendados: temperatura 0,2 y hasta 400 tokens de respuesta.

### Paso 7. Revisar la respuesta

La app revisa el texto del modelo **sin usar otro modelo**:

- Una cita `[id]` que no corresponde a una ficha entregada DEBE quitarse o mostrarse tachada con la nota
  "cita no válida".
- Si la respuesta no cita ninguna ficha, la app DEBE avisar: "Esta respuesta no indica de qué ficha sale.
  Revisá las fuentes de abajo."
- Si el modelo responde con la frase de "sin información", la app muestra igual las fichas encontradas.

### Paso 8. Mostrar

En cada respuesta DEBEN verse: las fuentes usadas (con el texto completo de cada ficha a un toque), el
aviso de IA y, si el paquete es sensible y Borrador, la advertencia. Las citas del texto DEBERÍAN llevar a
su ficha.

### Paso 9. Sin modelo

Si el modelo no se puede cargar (poca memoria, placa sin soporte), la app DEBE seguir funcionando en
**modo búsqueda**: pasos 1 a 5 y mostrar las fichas, sin texto generado.

### Paso 10. Privacidad

La pregunta, el perfil y el historial no salen del teléfono. En la red de teléfonos
([RFC 0001](0001-red-de-telefonos.md)), el teléfono que ayuda recibe solo la pregunta, hace los pasos 2 a
5 y devuelve **fichas, no respuestas**: así las citas siguen siendo verificables y el perfil no viaja.

### Evaluación: `preguntas.jsonl`

Cada paquete fuente PUEDE incluir `preguntas.jsonl`, una pregunta de prueba por línea:

```json
{"pregunta": "¿Cuántos minutos de actividad por semana recomienda la OMS?", "esperadas": ["eg-recom-adultos-001"]}
{"pregunta": "¿Cómo se cambia una rueda de bicicleta?", "esperadas": []}
```

`esperadas: []` significa que el paquete DEBE contestar "sin información".

- Para pasar a nivel **Revisado**, un paquete DEBE traer al menos 20 preguntas, de las cuales al menos 5
  fuera del tema.
- Nueva herramienta `okp evaluar paquete.okp` que informa:
  - **acierto@3:** porcentaje de preguntas del tema donde alguna ficha esperada aparece entre las 3 primeras;
  - **silencio correcto:** porcentaje de preguntas fuera del tema que dan "sin información";
  - **silencio de más:** preguntas del tema que dan "sin información" (umbral demasiado alto).
- Meta recomendada para Revisado: acierto@3 ≥ 90 % y silencio correcto ≥ 80 %.
- **Prueba de conformidad de apps:** con los paquetes y preguntas del repositorio, una app compatible DEBE
  devolver las mismas fichas, en el mismo orden, que la herramienta de referencia (tolerancia: empates de
  puntaje).

## Compatibilidad

- Pasa a **norma 0.2**. Los paquetes 0.1 siguen abriéndose: si el manifiesto no trae los prefijos, se usan
  los de `multilingual-e5-small`.
- `preguntas.jsonl` es opcional para paquetes Borrador.
- La app web ya cumple los pasos 1, 2.1, 2.2, 3 (un paquete), 4, 5 (sin presupuesto), 6, 8 y 9. Falta: 2.3
  seguimiento, varios paquetes, presupuesto, paso 7 y la evaluación.

## Alternativas

- **Reescribir la pregunta con el modelo** (lo que hacen muchos sistemas en la nube): descartado por tiempo
  en el teléfono y riesgo de inventar.
- **Mandar el historial al modelo:** mejora la conversación, pero con modelos de 1.000 millones de
  parámetros y poco contexto empeora la fidelidad a las fichas.
- **Reordenar con un segundo modelo (reranker):** mejora la búsqueda pero suma otro modelo de cientos de MB.
  Queda como opción a medir con `okp evaluar`.
- **Verificar la respuesta con el modelo:** duplica el tiempo. La revisión de citas del paso 7 es barata y
  determinista.

## Preguntas abiertas

- ¿El umbral 0,82 sirve igual en inglés? Hay que calibrarlo con `preguntas.jsonl` en inglés.
- **El umbral único no alcanza (medido el 30 de noviembre de 2026).** En entrenamiento general separa bien
  (100 % de silencio correcto), pero en agua y emergencias y en montaña y senderismo hay preguntas del tema con
  0,81 y ajenas con hasta 0,85: 71 % de silencio correcto. Opciones a medir: un umbral por paquete calibrado
  con su `preguntas.jsonl` y guardado en el manifiesto; exigir que la búsqueda por palabras también encuentre
  algo; o un modelo de embeddings que separe mejor.
- ¿Cuánto mejora EmbeddingGemma frente a `multilingual-e5-small` en acierto@3? Medirlo con el paquete de
  entrenamiento.
- ¿La frase de "sin información" debe ser fija por idioma o puede definirla cada paquete?
