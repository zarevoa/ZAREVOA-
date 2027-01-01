# ZAREVOA — Regularización histórica de octubre y noviembre de 2026

Corte de recuperación: 1 de enero de 2027. El objetivo es conservar todo el trabajo anterior antes de desarrollar destinos nuevos. Inventario de las 61 fechas de 1-oct a 30-nov, con evidencia recuperada de informes enviados en conversación, no archivos ZIP/JSON originales comprobados. Se conserva la separación entre reportado, recuperado, incorporado en rama de trabajo, probado y aprobado.

## Primer lote de regularización

- 61/61 fechas con metadatos de informes localizados; 82 códigos de país mencionados, de los que 59 pertenecen al inventario prioritario de 127. 37 códigos con más de una fecha: no considerar una nueva expansión cada repetición.
- 53 nombres de ZIP identificados, ninguno de esos binarios recuperado/verificado. 54 informes tienen una cifra diaria exacta reportada, 7 aproximaciones/rangos; no sumar los números como POI únicos.
- 658 menciones nominales documentadas (486 octubre, 172 noviembre), repartidas en 15 jornadas, 20 países. Las otras 46 jornadas tienen solo registro de entrega, no listas nominales todavía. Los nombres pueden ser zonas amplias, experiencias, conjuntos, nombres genéricos o alias; no corresponden uno a uno a los registros originales. Se preservan as-is, sin IDs originales, duración, coordenadas ni verificación externa.
- 31 resúmenes de circuitos con etiqueta/duración histórica, no secuencia diaria ni traslados comprobados.
- 20 identificadores de reglas candidatas recuperados de los primeros informes, 3 con lógica descrita; 14 resúmenes temáticos de reglas reportadas. No activarlas ni sumarlas a reglas únicas implementadas hasta reconciliar equivalencia semántica y probarlas.
- Los 276 candidatos normalizados de la rama previa se mantienen sin cambio. No incorporar menciones al catálogo ejecutable hasta obtener datos específicos, distinguir POI/experiencia/territorio, conciliar alias y verificar operatividad.

## Archivos versionados en su ubicación técnica

- `data/destinations/recovery/2026-10_to_2026-11/report-register.json`: fechas, países, cifras, archivos mencionados, controles, índice por país y conciliación histórica.
- `data/destinations/recovery/2026-10_to_2026-11/named-mentions-2026-10.json`, `data/destinations/recovery/2026-10_to_2026-11/named-mentions-2026-11.json`: menciones recuperadas con fecha, zona, fuente y bloqueo.
- `data/destinations/recovery/2026-10_to_2026-11/circuit-summaries.json`: circuitos de archivo no ejecutables.
- `engine/rules/recovery/oct-nov-2026-reported.json`: reglas y temas de archivo, no registro activo.
- `scripts/validate-oct-nov-recovery.py`: validaciones de fechas, referencias, claves, conteos, bloqueo y overlay.

## Conciliación de evidencia histórica

| Región | Universo utilizado | Corte anterior con evidencia | Ahora | Sin evidencia |
|---|---:|---:|---:|---:|
| Europa | 44 | 44 | 44 | 0 |
| Asia | 48 | 47 | 47 | 1 |
| América | 35 | 24 | 28 | 7 |
| Total | 127 | 115 | 119 | 8 |

Nuevos antecedentes recuperados, NO nueva expansión: Bahamas (BS, 30-oct), República Dominicana (DO, 15-oct), El Salvador (SV, 20-oct), Nicaragua (NI, 22-oct). Quedan KP; AG, CU, HT, HN, JM, VC, VE sin evidencia localizada en los cortes inspeccionados. El overlay deriva del inventario histórico y la recuperación anterior sin sobrescribirlos.

## Incidencias y límites

- 2-oct: informe posteriormente descartado por duplicidad; se conserva como registro histórico bloqueado.
- 22-oct: el informe fechado confirma HU/NI, no HU/SK de un resumen posterior.
- 28–30 nov: separar cifras diarias reportadas (54, 30, 27) de acumulados reportados (142, 180, 207). El 29-nov la diferencia del acumulado es 38 pero el desglose de país reportado es 30; además, los fragmentos traen cantidades de menciones distintas al total de POI. Conservar discrepancias, no inventar reconciliación.
- Los territorios de África/Oceanía aparecen solo como auditoría de reportes históricos; no se abren nuevos trabajos de expansión allí.
- Algunos recuentos por país se derivan de una cifra de país y el lote completo, no de un archivo original. Los conteos de reglas son por informe, no únicos. No confirman que los ZIP mencionados se hayan generado o guardado.

## Regularización pendiente (criterio de cierre)

1. Continuar las 46 jornadas sin menciones y las 15 con recuperación parcial; localizar ZIP/JSON originales, tablas completas, campos, circuitos diarios y reglas verificables; si no se recuperan, registrar intento, fecha y datos irrecuperables sin recrearlos como si fueran originales.
2. Conciliar por código, zona, POI/experiencia y alias; cruzar lotes repetidos, septiembre, diciembre y catálogos anteriores. No sumar menciones a POI normalizados. Verificar geocodificación, disponibilidad, horarios, seguridad y acceso antes de integrar. No dar por hecho que los lugares estén habilitados.
3. Versionar las nuevas recuperaciones con evidencia, validaciones, SHA remoto y estado, en esta PR de trabajo #3; no modificar main, registro activo, sitio o despliegue sin las validaciones y aprobación.
4. Retomar expansión de países pendientes solo cuando el inventario histórico esté conciliado y los vacíos hayan quedado explícitamente documentados. Mantener África/Oceanía en pausa de expansión.

Pruebas reproducibles: `python3 scripts/validate-oct-nov-recovery.py`, `python3 scripts/validate-destination-recovery.py`, `node --test tests/recovery-catalog.test.mjs`. Estas son pruebas de conservación/estructura, no de comportamiento productivo, reservas ni recomendaciones reales.
