# Agua segura y emergencias

Paquete OKP para potabilizar y guardar agua, armar un kit de emergencia y prevenir la intoxicación con monóxido
de carbono, sin internet.

- **Público:** hogares rurales o sin red de agua, escuelas rurales, personas que se preparan para cortes de luz,
  inundaciones u otros desastres, y quienes trabajan en lugares remotos.
- **Nivel:** Borrador (sin revisión de una persona experta todavía).
- **Licencia del paquete:** CC BY-SA 4.0.

## Fuentes (dominio público, gobierno de EE. UU.)

- CDC (2024). *How to Make Water Safe in an Emergency.* https://www.cdc.gov/water-emergency/about/index.html
- FEMA, Ready.gov (2026). *Build A Kit.* https://www.ready.gov/kit
- FEMA, Ready.gov (2021). *Water.* https://www.ready.gov/water
- CDC (2026). *Carbon Monoxide (CO) Poisoning Basics.* https://www.cdc.gov/carbon-monoxide/about/index.html

Las guías son de EE. UU.: las cantidades vienen en galones, cuartos y pies, y las fichas agregan la equivalencia
aproximada en litros y metros. Los números de emergencia de las fichas son los de Argentina.

**Diferencia entre fuentes:** para la lavandina, Ready.gov (2021) indica concentración de 5,25 a 6 % y no ajusta
el hervido por altura; los CDC (2024) indican 5 a 9 % y 3 minutos de hervido por encima de 6.500 pies. Las fichas
siguen a los CDC, que es la fuente más nueva, y lo aclaran.

## Calidad de la búsqueda

`preguntas.jsonl` trae 31 preguntas de prueba: 24 del tema y 7 ajenas. Medición del 30 de noviembre de 2026
(`okp evaluar`, `multilingual-e5-small`, umbral 0,82):

- Acierto@3: **96 %** (23 de 24).
- Silencio correcto: **71 %** (5 de 7). Contesta de más ante "¿Cómo hago pan casero?" (0,832) y una pregunta sobre minutos de ejercicio (0,826).
- Fallan: "Vivo a 2500 metros, ¿cambia el tiempo de hervor?" (0,810, queda debajo del umbral).

**Problema abierto:** con este paquete, el umbral único de 0,82 no separa bien. Hay preguntas del tema por
debajo (0,81) y preguntas ajenas por encima (hasta 0,85). Ver la pregunta abierta sobre el umbral en el
[RFC 0002](../../docs/rfc/0002-protocolo-rag.md).

## Pendiente

- Revisión de una persona con experiencia en salud ambiental o gestión de emergencias.
- Conservación de alimentos en cortes de luz (la fuente de FoodSafety.gov no se pudo leer).
