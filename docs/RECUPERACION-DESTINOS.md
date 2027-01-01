# Recuperación de destinos ZAREVOA — corte 2027-01-01

## Alcance y evidencia

Rama base: `main` en `57a770fa90cf77625249ea792f0b1b682a79702e` (28-09-2026). Datos en `data/destinations/recovery/`; no conectados a la web pública. El sitio vigente usa itinerarios definidos dentro de `index-2.html` (planes específicos para Indonesia, Italia y Perú y alternativa genérica), no lee este catálogo. El registro activo `engine/rules/rule-registry.js` contiene 7 reglas; las reglas recuperadas no se activan automáticamente.

- Inventario M49 histórico: 127 Estados, 111 identificados en historial (Europa 44/44, Asia 43/48, América 24/35), 16 sin evidencia localizada; Taiwán y Kosovo separados. No equivale a 111 países implementados.
- 11–17 diciembre: 101 registros de interés reconstruidos en 14 países, 11 módulos no ejecutables y 8 reglas reportadas. Se verificó el manifiesto de la reconstrucción, no los paquetes originales. Se preservan cuatro archivos sin cambios; jornadas sin identificadores internos de ejecución.
- 30 septiembre: recuperadas propuestas de Finlandia, Uzbekistán y Singapur. Kenia queda fuera del lote por la pausa acordada.
- Barcelona (España): 89 registros de interés y experiencias, 20 agrupaciones, 5 perfiles de validación ficticios. Las 22 referencias a agrupaciones no definidas se conservan como incidencias; no se generan agrupaciones de manera especulativa.
- Catálogo histórico de 56 reglas globales del paquete de sincronización de septiembre; estado de implementación desconocido. No sustituye las 7 reglas en código.

## Estado de la conciliación

Los 190 registros de interés son candidatos de dos fuentes, no registros aprobados para itinerarios. La semana recuperada incluye tiempos estimados, no horarios reales. Barcelona conserva valores de prototipo y fuentes generales, no disponibilidad dinámica. Las coordenadas, Google Place IDs, precios, horarios, condiciones de acceso y transporte se deben comprobar para cada lugar antes de cualquier publicación. No se afirma que todos los destinos sean seguros para viajar.

No se recuperaron los paquetes originales del 11–17 ni los del 7–10; se localizaron reportes históricos parciales (7 dic Ucrania/Bielorrusia: 15 lugares reportados; 8 dic Rusia/Kosovo: 16, sin archivos originales disponibles en esta revisión). Del 18 diciembre al 1 enero no se han localizado paquetes adicionales con datos suficientes para incorporación. El 29 diciembre y 1 enero se reportó bloqueo de sincronización, no expansión nueva. No contar menciones ni conteos como lugares recuperados.

Pendientes históricos: Asia AF, KP, PS, SY, YE; América AG, BS, CU, DO, SV, HT, HN, JM, NI, VC, VE. África y Oceanía permanecen en pausa.

## Validación y criterios de aceptación

Ejecutar `python3 scripts/validate-destination-recovery.py` desde la raíz. Valida identificadores, referencias de módulos, integridad de archivos originales, concordancia de conteos, clasificación, bloqueo de publicación y catálogo de reglas no activas. Las referencias faltantes de Barcelona son alertas conocidas; si aparecen otras, la prueba falla.

Próximo lote: recuperar originales restantes, eliminar duplicidades por identificadores y geografía, normalizar al contrato DestinationObject (id, type, country, region, city, name, geo, tags, profile_weights, typical_duration, access_state, dependencies, seasonal_rules, capacity_loads, friction_effects, pricing, confidence, source_refs, last_verified). Integrar el catálogo en una rama de pruebas, comprobar ubicación, accesos, horarios, seguridad, trayectos, límites por ritmo y regresiones. Mantener los registros no validados fuera del planificador y presentar PR con ruta y hash de commit; publicar solo tras validación y aprobación. No tocar el flujo de despliegue de producción.

## Actualización posterior del 1 de enero

La recuperación adicional por filas de conversación cubre los informes 7–10 y 18–19 de diciembre (86 registros). Las cifras anteriores describen el corte inicial; los paquetes originales siguen sin localizarse. Para el nuevo corte, 276 candidatos y 115/127 Estados con evidencia histórica, ver [RECUPERACION-INFORMES-2027-01-01.md](RECUPERACION-INFORMES-2027-01-01.md). No equivale a integración productiva.

## Regularización de octubre y noviembre (1 de enero)

Se ha creado el registro de 61 jornadas y un primer lote nominal/temático de recuperación de los dos meses. Consultar [RECUPERACION-OCT-NOV-2026.md](RECUPERACION-OCT-NOV-2026.md). El overlay más reciente es 119/127 con evidencia histórica (no implementación); 658 menciones adicionales de archivo no se suman a los 276 candidatos normalizados. La recuperación nominal de las jornadas restantes y los archivos originales continúa pendiente.
