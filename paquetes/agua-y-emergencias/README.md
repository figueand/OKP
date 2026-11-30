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

`preguntas.jsonl` trae 31 preguntas de prueba: 24 del tema y 7 ajenas. El paquete usa un umbral propio de
**0,84** (`umbral:` en `paquete.yaml`), calibrado con `okp evaluar --calibrar`. Medición del 30 de noviembre de
2026 (`multilingual-e5-small`):

| Umbral | Acierto@3 | Silencio correcto | Silencio de más |
| --- | --- | --- | --- |
| 0,82 (el de la norma) | 96 % | 71 % (5 de 7) | 1 |
| **0,84 (el del paquete)** | **96 %** | **100 % (7 de 7)** | 1 |

- Falla: "Vivo a 2500 metros, ¿cambia el tiempo de hervor?" (0,810, queda debajo del umbral).
- Con solo 31 preguntas, el umbral puede no generalizar: hacen falta más preguntas de prueba.

## Pendiente

- Revisión de una persona con experiencia en salud ambiental o gestión de emergencias.
- Conservación de alimentos en cortes de luz (la fuente de FoodSafety.gov no se pudo leer).
