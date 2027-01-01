# Recuperación adicional de informes ZAREVOA — 1 de enero de 2027

Continuación del PR #3. Recuperación por fecha y filas de informes de conversación previamente emitidos, no de los ZIP/JSON originales y no de fuentes turísticas independientes. No se cambian datos históricos, reglas activas, sitio público ni flujo de despliegue.

| Fecha histórica | Ámbito | Filas recuperadas |
|---|---|---:|
| 07-12-2026 | Ucrania, Bielorrusia | 15 |
| 08-12-2026 | Rusia, Kosovo (código especial XK) | 16 |
| 09-12-2026 | China, India | 17 |
| 10-12-2026 | Emiratos Árabes Unidos, Maldivas | 17 |
| 18-12-2026 | Palestina, Afganistán | 10 |
| 19-12-2026 | Siria, Yemen | 11 |
| **Total** | **11 Estados de la clasificación del inventario + Kosovo por separado** | **86** |

Archivo: `data/destinations/recovery/reports-20261207-10-18-19.json`. Identificadores nuevos y estables para las filas recuperadas; fecha y hora UTC del informe histórico, procedencia de conversación y condición original no verificado explícitas. El informe del 7 de diciembre no aporta exigencia; Socotra (archipiélago, no un POI puntual) no tiene duración ni exigencia definidas. Son datos nulos, no imputados. Para la fila de centro histórico ucraniano se conserva Lviv según recuperación específica de la fila, no el resumen general contradictorio.

Se preservan separadamente los 101 registros de la reconstrucción 11–17 y los 89 de Barcelona. El catálogo experimental suma **276 registros candidatos**, 26 códigos ISO del inventario y XK especial (no se cuenta como Estado adicional). Se verificó ausencia de IDs y claves exactas duplicadas por país/zona/nombre en este corte; no se ha validado equivalencia semántica, geográfica o aliases. El total es de registros, no de POI únicos geocodificados ni destinos operativos.

## Inventario y cobertura histórica (no implementación)

| Región | Estados considerados | Con evidencia histórica anterior | Con evidencia adicional | Sin evidencia localizada |
|---|---:|---:|---:|---:|
| Europa | 44 | 44 | 44 | 0 |
| Asia | 48 | 43 | 47 | 1 |
| América | 35 | 24 | 24 | 11 |
| Total | 127 | 111 | 115 | 12 |

Evidencia nueva para AF, PS, SY, YE; permanece pendiente KP y AG, BS, CU, DO, SV, HT, HN, JM, NI, VC, VE. No reescribir el inventario fuente del 17 de diciembre ni equiparar evidencia con implementación. No se recuperaron datos nuevos de esas 12 jurisdicciones; tampoco paquetes originales del 7–10, 18–19 ni nuevas filas confirmadas del 20–31. Las 7 etiquetas de reglas informadas (SAFE, REGIONAL, ACCESS, HERITAGE, UNKNOWN, LOCAL, PACE) no son reglas ejecutables ni incrementan el conteo de reglas únicas; no se recuperó definición completa de módulos del 18–19.

## Pruebas
- `python3 scripts/validate-destination-recovery.py`: PASS (verificación de fuente histórica original; 22 referencias Barcelona permanecen como advertencia conocida en fuente inmutable).
- `node --test tests/recovery-catalog.test.mjs`: 21/21 PASS. Prueba adicional de 86 filas, trazabilidad, separación XK, nulos, 115 códigos con evidencia, integridad, duplicados exactos, rechazo de entradas inválidas y bloqueo de publicación.
- El adaptador normaliza los nuevos candidatos sin coordenadas ni Google Place IDs y conserva fuente, fecha, minutos históricos o nulo, exigencia histórica o nulo. No sugiere rutas ni permite publicar.
- No se verificó seguridad, accesibilidad, transporte, precios, horarios, geocodificación, reservas o restricciones de viaje. No usar estas fichas como recomendaciones de viaje, en especial en zonas afectadas por conflictos o restricciones. Antes de publicar: comprobar fuentes oficiales vigentes de cada lugar, condiciones de viaje y accesibilidad, corroborar coordenadas y rutas, y realizar pruebas funcionales de Engine con integración independiente del candidato histórico.

África y Oceanía siguen en pausa. Mantener PR en borrador y rama main intacta. Siguiente: validación operativa de identidades y ubicación, y continuación de expansión de los 12 países sin evidencia según prioridades acordadas.
