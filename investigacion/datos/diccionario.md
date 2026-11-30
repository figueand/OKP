# Diccionario de datos / Data dictionary

## telefonos.csv — una fila por envío / one row per submission

Lo arma `scripts/importar.py`. Para analizar, la unidad es el teléfono (`id_prueba`), no la fila.

| Columna | Qué es / What it is | Valores |
| --- | --- | --- |
| fuente | De dónde vino / source | `github`, `reddit` (carpeta en `crudos/`) |
| ref | Issue, discusión o archivo de origen | `#12`, `D18`, `r-rag-2026-12-03.txt` |
| del_autor | 1 si lo mandó el autor del estudio (se informa aparte) | 1, 0 |
| fecha | Día de la prueba / test date | AAAA-MM-DD |
| version_app | Commit de la app | `abc1234` |
| id_prueba | Número al azar del navegador / random browser id | 8 letras y números |
| telefono | Modelo del teléfono / phone model | texto; vacío si no se sabe |
| sistema | Sistema y versión / OS | `Android 14` |
| navegador | Navegador y versión / browser | texto |
| familia_navegador | Navegador agrupado | `chrome`, `samsung`, `firefox`, `edge`, `opera`, `brave`, `safari`, `otro` |
| memoria_gb | Memoria según el navegador (redondeada, máx. 8) / RAM | número |
| nucleos | Núcleos del procesador / CPU cores | número |
| gpu | Placa de video según WebGPU | texto, o `sin WebGPU` |
| gpu_f16 | Soporta 16 bits / shader-f16 | 1, 0, vacío |
| gpu_buffer_mb | Tamaño máximo de memoria de la placa por bloque | número |
| modo | Modo al enviar / mode | `ia`, `busqueda` |
| modelo_ia | Última IA probada (id de WebLLM) | texto |
| familia_ia | IA agrupada | `llama-3.2-1b`, `qwen2.5-1.5b`, `gemma-3-1b`, `ninguna` |
| carga | Resultado del último intento / last-attempt load outcome | `ok`, `error`, `interrumpida` (interrupted), `en_curso` (el reporte se copió con la IA trabajando), `sin_dato` |
| intentos | Intentos de carga con ese modelo / attempts | número |
| primer_resultado | Resultado del primer intento / first-attempt outcome | como `carga` |
| pestana_oculta | La pestaña quedó oculta con la IA trabajando / tab hidden | 1, 0 |
| std_tokens_s, std_ttft_s, std_prefill_s | Prueba estándar: tokens/s, segundos hasta la primera palabra, lectura del pedido | número |
| bateria_pct, cargando | Batería y si está cargando / battery | número; 1, 0 |
| prep_reinicio, prep_apps, prep_ahorro | Lo que dice la persona que hizo antes de cargar la IA: reinició el teléfono, cerró las otras apps, apagó el ahorro de batería | 1, 0, vacío |
| libre_gb | Espacio disponible para la app según el navegador (`navigator.storage.estimate`) | número |
| segundos_carga | Segundos que tardó en cargar | número |
| respuestas | Respuestas de la IA medidas | número |
| tokens_s | Mediana de tokens por segundo / median decode tokens/s | número |
| ttft_s | Mediana de segundos hasta la primera palabra | número |
| ilegibles | Respuestas cortadas por texto roto / garbled | número |
| negativas_falsas | Respuestas en que la IA dijo «no tengo información» aunque la búsqueda encontró fichas (la app muestra la ficha) / false refusals | número |
| busqueda_ms | Mediana de milisegundos por búsqueda | número |
| comentario | Lo que escribió la persona | texto |

## busqueda.csv — una fila por pregunta de prueba y corrida / one row per test question and run

Lo arma `scripts/busqueda.py`. Cada corrida agrega filas con su fecha y commit.

| Columna | Qué es |
| --- | --- |
| fecha, commit | Cuándo y con qué versión se midió |
| paquete, version_paquete | Paquete medido |
| modelo_embeddings, umbral, k | Configuración de la búsqueda |
| pregunta | Texto de la pregunta |
| fuera_de_tema | 1 si la respuesta correcta es "no tengo información" |
| esperadas, obtenidas | Fichas esperadas y devueltas, separadas por `|` |
| similitud | Similitud más alta con cualquier ficha |
| correcta | 1 si acertó (o se calló bien) |

## crudos/

Solo el bloque del resultado, tal como lo pegó la gente (por ejemplo, en Reddit), **sin nombre de usuario ni el resto del comentario**. Un archivo por hilo:
`crudos/reddit/r-<subreddit>-<fecha>.txt`. No se edita: si un dato está mal, se corrige en el análisis y se anota.
