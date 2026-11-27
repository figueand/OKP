---
id: guia-que-es-okp-001
subtema: conceptos
titulo: Qué es un paquete OKP
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** un paquete OKP es un archivo `.okp` que guarda conocimiento sobre un tema en forma de fichas cortas, listo para que una IA local lo consulte en el celular sin internet.

**Cómo aplicarlo:** 1) Elegí un tema concreto, por ejemplo huerta urbana o primeros auxilios. 2) Escribí fichas de una sola idea, con su fuente. 3) Construí el paquete con la herramienta `okp construir`. 4) Copialo al celular y abrilo con una app compatible.

**Cifras:** cada ficha tiene como máximo 200 palabras; lo ideal es entre 120 y 180.

**Errores y señales de alerta:** mezclar varios temas en un mismo paquete empeora la búsqueda. Copiar texto de libros con derechos de autor impide publicar el paquete.

**Fuente:** Norma OKP 0.1, sección "La norma", https://github.com/figueand/okp/blob/main/spec/okp-0.1.md

---
id: guia-ficha-buena-001
subtema: fichas
titulo: Cómo escribir una buena ficha
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** una buena ficha trata una sola idea, se entiende sola y dice de dónde sale cada dato. Es corta porque el modelo del celular lee cada palabra antes de responder.

**Cómo aplicarlo:** 1) Empezá por la idea clave en dos o tres líneas. 2) Agregá pasos concretos para aplicarla. 3) Incluí cifras solo si figuran en la fuente. 4) Señalá los errores frecuentes. 5) Cerrá con la fuente: título y página, o una dirección web.

**Cifras:** no consta en las fuentes un largo óptimo único; la norma fija un tope de 200 palabras.

**Errores y señales de alerta:** las frases absolutas suelen ser falsas fuera de contexto. Si una ficha necesita dos ideas, conviene partirla en dos fichas con identificadores distintos.

**Fuente:** Norma OKP 0.1, sección "Fichas", https://github.com/figueand/okp/blob/main/spec/okp-0.1.md

---
id: guia-busqueda-hibrida-001
subtema: conceptos
titulo: Cómo encuentra la app las fichas
nivel: intermedio
idioma: es
revisada: no
---
**Idea clave:** la app combina dos búsquedas. Una encuentra fichas que comparten palabras con la pregunta (FTS5). La otra encuentra fichas con significado parecido, aunque usen otras palabras (vectores o embeddings).

**Cómo aplicarlo:** 1) La app convierte la pregunta en un vector con el modelo de embeddings común. 2) Busca por palabras y por significado. 3) Une los dos rankings con fusión por rango recíproco (RRF). 4) Le pasa al modelo de lenguaje las dos o tres mejores fichas. 5) Si ninguna es suficientemente parecida, responde que no tiene información.

**Cifras:** la implementación de referencia usa k = 60 en la fusión RRF y toma 20 candidatos de cada búsqueda.

**Errores y señales de alerta:** si el paquete se construyó con otro modelo de embeddings, los vectores no son comparables y la app debe rechazarlo.

**Fuente:** Norma OKP 0.1, sección "Búsqueda", https://github.com/figueand/okp/blob/main/spec/okp-0.1.md

---
id: guia-niveles-confianza-001
subtema: comunidad
titulo: Niveles de confianza de un paquete
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** cada paquete muestra cuánto se puede confiar en él. Hay cuatro niveles: Borrador, Comunidad, Revisado y Validado.

**Cómo aplicarlo:** 1) Un paquete que pasa el validador automático empieza como Borrador. 2) Pasa a Comunidad cuando varias personas distintas lo marcan como útil. 3) Llega a Revisado cuando alguien con experiencia en el tema lo revisa completo en público. 4) Es Validado cuando un profesional del área firma digitalmente esa versión exacta.

**Cifras:** la cantidad de valoraciones necesaria para el nivel Comunidad todavía no está definida en la norma 0.1.

**Errores y señales de alerta:** si el paquete cambia después de una firma, la firma deja de valer y el nivel baja hasta una nueva revisión. Los paquetes sensibles en Borrador se muestran con advertencia.

**Fuente:** Norma OKP 0.1, sección "Validación", https://github.com/figueand/okp/blob/main/spec/okp-0.1.md

---
id: guia-temas-sensibles-001
subtema: seguridad
titulo: Qué es un paquete sensible
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** un paquete es sensible cuando un consejo equivocado puede lastimar a alguien: salud, deporte, nutrición, primeros auxilios, electricidad o química, entre otros. Esos paquetes llevan reglas que la app aplica sin depender del modelo.

**Cómo aplicarlo:** 1) Marcá `sensible: true` en `paquete.yaml`. 2) Agregá un archivo `seguridad.json` con el aviso fijo y las palabras de riesgo. 3) Para cada grupo de palabras, escribí el mensaje que la app debe anteponer, como recomendar consultar a un profesional.

**Cifras:** no consta en las fuentes una lista cerrada de temas sensibles; la norma da ejemplos.

**Errores y señales de alerta:** confiar solo en el prompt del modelo para la seguridad es insuficiente, porque los modelos chicos pueden ignorar instrucciones. El repositorio no acepta paquetes cuyo fin sea causar daño.

**Fuente:** Norma OKP 0.1, sección "Seguridad", https://github.com/figueand/okp/blob/main/spec/okp-0.1.md

---
id: guia-licencia-contenido-001
subtema: comunidad
titulo: Qué contenido se puede publicar
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** en el repositorio público solo se publican fichas que sean resúmenes propios, con su cita, y con una licencia libre que permita compartirlas.

**Cómo aplicarlo:** 1) Usá fuentes abiertas: material propio, dominio público, Wikipedia, guías oficiales de organismos públicos o documentación con licencia libre. 2) Escribí cada ficha con tus palabras. 3) Indicá la licencia en `paquete.yaml`; la recomendada es CC BY-SA 4.0. 4) Citá la fuente en cada ficha.

**Cifras:** no constan en las fuentes porcentajes ni límites de citas textuales; la norma pide no copiar texto.

**Errores y señales de alerta:** un paquete armado con resúmenes de libros con derechos de autor puede usarse en forma personal, pero no se publica. Ante dudas sobre una fuente, conviene consultar a alguien con formación legal.

**Fuente:** Norma OKP 0.1, sección "Licencia del contenido", https://github.com/figueand/okp/blob/main/spec/okp-0.1.md
