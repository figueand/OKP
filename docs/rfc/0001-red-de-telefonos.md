# RFC 0001: red de teléfonos cercanos (módulos de conocimiento y de cálculo)

- **Autor/a:** @figueand
- **Estado:** en discusión
- **Fecha:** 2026-11-28
- **Afecta a:** norma | apps

## Resumen

Que varios teléfonos cercanos, sin internet, trabajen juntos de dos maneras:

1. **Módulos de conocimiento:** cada teléfono aporta los paquetes `.okp` que tiene y los demás le piden fichas.
2. **Módulos de cálculo:** cada teléfono aporta memoria y procesador para correr una IA más grande, o para
   atender a más personas a la vez.

## Motivación

Un teléfono de 4 a 8 GB de RAM solo corre modelos chicos (1 a 4 mil millones de parámetros) y guarda pocos
paquetes. En una escuela, un club, un centro de salud rural o un pueblo sin señal suele haber muchos
teléfonos juntos. Si suman lo que tienen, el grupo tiene más conocimiento y una IA mejor que cada uno solo.

## Propuesta

### Parte A — Módulos de conocimiento (primero)

- Cada teléfono anuncia por Bluetooth de bajo consumo qué paquetes tiene (id, versión, idioma, temas).
- Una pregunta se busca primero en los paquetes propios. Si el tema está en otro teléfono, se le pide la
  búsqueda: viajan la pregunta y las 2 o 3 fichas que vuelven (pocos KB).
- La respuesta cita la ficha, la fuente **y el teléfono** de donde salió.
- Para copiar un paquete entero se usa WiFi directo (sin router ni internet).
- Las reglas de seguridad de los paquetes sensibles se aplican en el teléfono que responde, igual que hoy.
- Se respeta la licencia de cada paquete: los de uso personal (con material con derechos) no se comparten.

### Parte B — Módulos de cálculo (después de medir)

Hay tres formas, con ventajas distintas:

| Forma | Qué se gana | Qué no se gana |
| --- | --- | --- |
| Repartir las capas del modelo entre teléfonos | Correr un modelo más grande (mejores respuestas) | Velocidad: cada palabra recorre los teléfonos uno después del otro |
| Atender varias preguntas a la vez, cada teléfono con su modelo | Más preguntas por minuto en un grupo | Velocidad de una sola respuesta |
| "Ayudante rápido" (decodificación especulativa): un modelo chico propone palabras y uno grande las confirma | Hasta ~2 veces más velocidad con el modelo grande | Requiere que ambos modelos sean de la misma familia |

Por cada palabra generada, repartir capas mueve poco dato entre teléfonos (el estado interno de una
palabra: unos pocos KB), pero cada salto suma la demora de la red. Por eso hace falta WiFi; el Bluetooth
tiene demasiada demora para esto.

Proyectos existentes en computadoras: llama.cpp (modo RPC), exo, distributed-llama. Ninguno está pensado
para teléfonos con batería y calor.

### Prueba antes de decidir

Con 2 teléfonos Android conectados al hotspot de uno de ellos (llama.cpp en Termux, modo RPC):

1. Palabras por segundo de un modelo que entra en un teléfono, solo y repartido en dos.
2. Tamaño máximo de modelo en un teléfono y en dos.
3. Demora de la red entre los teléfonos (WiFi directo y hotspot).
4. Batería y temperatura después de 10 minutos de uso.

Dato de base ya medido: Gemma 3 1B (4 bits) genera 9,88 tokens/s en un Moto G77 (8 GB) con PocketPal.

## Compatibilidad

No cambia el formato `.okp`. La Parte A necesita un mensaje de anuncio (qué paquetes tiene cada teléfono) y
un mensaje de búsqueda remota, que se definirían en la norma 0.2 como sección optativa. Las apps que no lo
implementen siguen funcionando igual.

## Alternativas

- **Un teléfono "servidor" y los demás como pantallas:** simple, pero todo depende de un solo teléfono.
  Puede ser el primer paso de la Parte B.
- **Solo Bluetooth:** alcanza para pedir fichas, pero no para pasar paquetes ni repartir cálculo.

## Preguntas abiertas

- Android e iPhone juntos: Apple no permite WiFi directo con Android. ¿Hotspot de un teléfono, o solo
  Bluetooth para mezclar?
- Privacidad: la pregunta viaja a otro teléfono. ¿Se avisa siempre? ¿Se permite solo con teléfonos de
  confianza (emparejados con QR)?
- ¿Cómo se reparte la batería para que no se agote siempre el mismo teléfono?
