# Montaña y senderismo seguro

Paquete OKP para planificar salidas, elegir el equipo, actuar ante tormentas eléctricas y reconocer y atender la
hipotermia, el congelamiento y las enfermedades por calor, sin señal.

- **Público:** senderistas, montañistas, personas que trabajan en lugares remotos (guardaparques, técnicos de
  campo, docentes rurales) y grupos de escuelas o clubes.
- **Nivel:** Borrador (sin revisión de una persona experta todavía).
- **Licencia del paquete:** CC BY-SA 4.0.

## Fuentes (dominio público, gobierno de EE. UU.)

- NPS (2026). *Ten Essentials.* https://www.nps.gov/articles/10essentials.htm
- NPS (2024). *Hike Smart.* https://www.nps.gov/articles/hiking-safety.htm
- NWS. *Lightning safety outdoors.* https://www.weather.gov/safety/lightning-outdoors
- CDC (2026). *Preventing Hypothermia.* https://www.cdc.gov/winter-weather/prevention/index.html
- CDC/NIOSH (2026). *Cold Stress and Workers.* https://www.cdc.gov/niosh/cold-stress/about/index.html
- CDC/NIOSH (2026). *Heat-related Illnesses.* https://www.cdc.gov/niosh/heat-stress/about/illnesses.html

Las guías son de EE. UU.: temperaturas en °F, alturas en pies y distancias en millas; las fichas agregan la
equivalencia aproximada. Las páginas de NIOSH están escritas para trabajadores. Los números de emergencia son
los de Argentina.

## Calidad de la búsqueda

`preguntas.jsonl` trae 31 preguntas de prueba: 24 del tema y 7 ajenas. Medición del 30 de noviembre de 2026
(`okp evaluar`, `multilingual-e5-small`, umbral 0,82):

- Acierto@3: **92 %** (22 de 24).
- Silencio correcto: **71 %** (5 de 7). Contesta de más ante "¿Qué remedio tomo para la presión alta?" (0,852) y una pregunta sobre sentadillas (0,832).
- Fallan: "¿Es mejor linterna de mano o frontal?" (0,817, debajo del umbral) y "¿Le puedo dar un trago de whisky para que entre en calor?" (trae la ficha de señales de hipotermia, no la de qué hacer).

**Problema abierto:** con este paquete ningún umbral separa bien (28 de 31 con 0,82, 0,83 o 0,84), así que no trae umbral propio. Hay preguntas del tema por
debajo (0,81) y preguntas ajenas por encima (hasta 0,85). Ver la pregunta abierta sobre el umbral en el
[RFC 0002](../../docs/rfc/0002-protocolo-rag.md).

## Pendiente

- Revisión de una persona con formación en rescate o primeros auxilios en zonas agrestes.
- Fuentes argentinas con licencia libre (Parques Nacionales, Comisión de Auxilio) si se encuentran.
- Mal de altura con más detalle (la fuente usada solo da el umbral de riesgo).
