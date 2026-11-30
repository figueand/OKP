# Revisión previa al registro / Pre-registration review

30 de noviembre de 2026 · Revisión crítica del protocolo hecha antes de registrarlo en OSF, con la mirada de un
revisor de una revista de computación móvil y de métodos. Cada punto dice qué se cambió.

## Problemas importantes

1. **La unidad no es el teléfono, es el navegador del teléfono.** El número de prueba se guarda en el navegador:
   un mismo teléfono con Chrome y Firefox cuenta dos veces, y borrar los datos del navegador crea un número nuevo.
   **Cambio:** la unidad se llama «instalación» (teléfono + navegador). Para H1 por teléfono se agrupa además por
   modelo de teléfono cuando se conoce. Se informa cuántos modelos de teléfono distintos hay.

2. **La velocidad no se puede comparar entre personas.** Las preguntas, las fichas y el largo de la respuesta
   cambian; el tiempo hasta la primera palabra depende sobre todo del largo del pedido. **Cambio:** la app agrega
   una **prueba estándar**: el mismo pedido fijo y 128 palabras de salida exactas (`ignore_eos`), en todas las
   instalaciones. H2 se mide con la prueba estándar; las preguntas libres quedan como dato secundario.

3. **«Traba» mezcla cosas distintas.** Si la persona cambia de app y Android cierra la pestaña, o cierra el
   navegador a propósito, hoy cuenta como traba. **Cambio:** la categoría pasa a llamarse **«interrumpida»**; la
   app registra si la pestaña quedó oculta durante la carga. Se informa con y sin las interrupciones en las que la
   pestaña estuvo oculta (análisis de sensibilidad).

4. **El último intento esconde los fracasos.** Si la primera vez falla y la segunda anda, el último intento dice
   «anduvo». **Cambio:** la app cuenta los intentos y guarda el resultado del **primero**. H1 usa el primer intento
   (resultado principal) y el último (secundario).

5. **Los que se trabaron reportan menos.** Quien tuvo un mal resultado puede no volver. La tasa de fallas que
   midamos es un **mínimo**, no una estimación sin sesgo, y no conocemos cuántos probaron sin reportar. **Cambio:**
   se dice así en el protocolo y en el artículo.

6. **Datos de Reddit y privacidad.** Copiar comentarios de Reddit con el nombre de usuario y publicarlos con
   licencia CC BY puede chocar con las condiciones de Reddit y expone a las personas. **Cambio:** de los comentarios
   se guarda **solo el bloque del resultado**, sin nombre de usuario ni el resto del comentario.

## Problemas menores

7. **Batería y temperatura.** El ahorro de batería y el calor bajan la velocidad. **Cambio:** la app registra si
   el teléfono está cargando y el nivel de batería (si el navegador lo permite).
8. **La tendencia en el tiempo se confunde con cambios de la app.** Si cambia el modelo o el motor, la mejora puede
   ser de la app y no de los teléfonos. **Cambio:** la tendencia se analiza solo dentro del mismo modelo exacto y
   la misma versión del motor; los cambios se anotan.
9. **La búsqueda del navegador y la de Python deben dar lo mismo.** H4 se mide en Python pero la gente usa la app
   en JavaScript. **Cambio:** antes de cada ronda se verifica que las dos devuelvan las mismas 3 fichas en las
   preguntas de prueba.
10. **Preguntas externas para H4.** Falta decir cómo se juntan. **Cambio:** al menos 50 por paquete, con 20 % ajenas
    al tema, escritas por personas que no armaron las fichas, juntadas antes de mirarlas.
11. **Muchas comparaciones.** Hay muchos subgrupos. **Cambio:** se declara que los subgrupos son descriptivos y no
    se corrige por comparaciones múltiples; solo H2 y H4 tienen criterio de decisión.
12. **El umbral de 5 tokens por segundo** necesita fundamento: la lectura en silencio ronda 240 palabras por minuto
    (Brysbaert, 2019), unas 4 por segundo, y en español cada palabra son entre 1,3 y 1,6 tokens: unos 5–6 tokens por
    segundo. **Cambio:** se justifica así y se informan también los cortes de 3 y 10 tokens por segundo.

## Lo que está bien

Pregunta clara y útil; registro antes de los datos; declaración honesta de los datos piloto; unidad de análisis
pensada para evitar seudorreplicación; intervalos de Wilson adecuados para muestras chicas; código y datos
abiertos; reutilizable por otros proyectos.
