# Usar este protocolo en otro proyecto / Reusing this protocol

El protocolo sirve para cualquier sistema que corra una IA **en el teléfono** y busque en **fuentes propias**, no
solo para OKP. Para adaptarlo:

1. **Cambiá la app, no el método.** Copiá `app/src/prueba.js`: genera el mismo texto con cualquier motor WebGPU
   (WebLLM, transformers.js, wllama). Si tu app es nativa, generá el mismo texto con las mismas etiquetas.
2. **Mantené las etiquetas del texto** (`Teléfono / Phone`, `Carga / Load`…). Así `scripts/importar.py` lee tus
   datos sin cambios y los resultados se pueden juntar con los de otros proyectos.
3. **Tus preguntas de prueba**, en el formato de `preguntas.jsonl`: `{"pregunta": "...", "esperadas": ["id"]}`,
   con al menos 20 del tema y 5 ajenas (respuesta correcta: «no tengo información»). Mejor si las escribe otra
   persona.
4. **Las mismas medidas principales:** carga (ok · error · traba), tokens por segundo, segundos hasta la primera
   palabra, acierto@3 y silencio correcto. Podés agregar otras, pero no cambies cómo se calculan estas.
5. **Registrá tu versión** en OSF antes de juntar datos y citá este protocolo (ver `CITATION.cff`).
6. **Anotá los cambios** en la sección 9 de tu copia del protocolo.

---

The protocol applies to any system that runs a model **on the phone** over **its own sources**. Reuse
`app/src/prueba.js` (or produce the same labelled text from a native app), keep the labels so
`scripts/importar.py` reads your data unchanged, ship a `preguntas.jsonl` test set (≥20 on-topic, ≥5 off-topic,
ideally written by someone else), keep the core measures and their definitions, preregister your copy on OSF, cite
this protocol, and log deviations in section 9.
