# Entrenamiento general

Paquete piloto con 22 fichas sobre actividad física y entrenamiento para la salud: cuánto moverse según la
edad, cómo medir la intensidad, fuerza y equilibrio, cómo empezar y progresar, y cómo hacerlo con seguridad.

- **Público:** personas que quieren empezar o mantenerse activas; docentes y entrenadores que necesitan
  una referencia rápida.
- **Idioma:** español
- **Sensible:** sí (salud). Incluye `seguridad.json` con reglas para urgencias, síntomas, embarazo y
  enfermedades crónicas.
- **Licencia del contenido:** CC BY-SA 4.0
- **Nivel de confianza:** Borrador (ninguna ficha revisada todavía)

## Subtemas

| Subtema | Fichas |
| --- | --- |
| recomendaciones | adultos, más allá del mínimo, mayores de 65, 5 a 17 años, embarazo y posparto |
| intensidad | escala de 0 a 10, prueba del habla, ejemplos, tiempo sentado |
| fuerza-y-equilibrio | cuánta fuerza, series y repeticiones, beneficios, equilibrio |
| empezar-y-progresar | algo es mejor que nada, empezar a caminar, progresión, empezar con fuerza, entrada en calor |
| seguridad | riesgo, cuándo consultar, calor, equipo y lugares |

## Fuentes

Las fichas son resúmenes propios, sin copiar frases, de dos fuentes libres:

1. Bull FC y col. (2020). *World Health Organization 2020 guidelines on physical activity and sedentary
   behaviour.* Br J Sports Med 54:1451-1462. Licencia CC BY 4.0. https://doi.org/10.1136/bjsports-2020-102955
2. U.S. Department of Health and Human Services (2018). *Physical Activity Guidelines for Americans,
   2nd edition.* Obra del gobierno de EE. UU., dominio público.
   https://health.gov/sites/default/files/2019-09/Physical_Activity_Guidelines_2nd_edition.pdf

## Pendiente

- Revisión completa por una persona con formación en ciencias del ejercicio (para pasar a "Revisado").
- Ampliar con fuentes libres sobre técnica de ejercicios, planificación y poblaciones especiales.

## Calidad de la búsqueda

`preguntas.jsonl` trae 31 preguntas de prueba: 24 del tema y 7 ajenas. Medición del 29 de noviembre de 2026
(`okp evaluar`, `multilingual-e5-small`, umbral 0,82):

- Acierto@3 (la ficha correcta está entre las 3 primeras): **96 %** (23 de 24). Era 91 % antes de buscar las
  palabras largas por sus 6 primeras letras.
- Silencio correcto (las preguntas ajenas dan "sin información"): **100 %** (7 de 7).
- Falla: "¿Bailar cuenta como actividad vigorosa?".
- La pregunta ajena más cercana ("¿Cómo se cambia la cubierta de una bicicleta?") da 0,820, justo debajo del umbral.
