# Conciliación de datos y adaptador del Engine — 1 de enero de 2027

## Resultado

La recuperación histórica se conserva sin sobrescribir. Se añade `data/destinations/recovery/barcelona/reconciliation-20270101.json`, un grafo de 35 agrupaciones: 20 definidas por la fuente histórica y 15 reconstruidas únicamente de los IDs referenciados en las fichas POI. Esto elimina las 22 referencias huérfanas en la capa conciliada. Además se trataron 6 declaraciones asimétricas (4 solo en POI y 2 solo en la definición de agrupación). Cada relación mantiene la indicación de qué fuente la declara. Las definiciones reconstruidas no tienen nombre editorial, duración o franja horaria inventados. Las relaciones históricas no prueban viabilidad geográfica o temporal.

Nueva evidencia: `identity-verification-20270101.json` contiene 5 identidades y direcciones institucionales/de visita confrontadas con sitios oficiales: Sagrada Família, Sant Pau, Palau de la Música, MACBA y CCCB. No se verificó acceso real, horario de la futura visita, precio, reservas, seguridad, coordenadas ni duración de traslados. No confundir dirección de contacto con acceso para visitantes.

## Adaptador experimental

`engine/destinations/recovery-catalog.mjs` carga mediante una función de lectura inyectada los dos conjuntos históricos, inventario, grupos, módulos y evidencia nueva. Normaliza los 190 candidatos y 11 módulos a una interfaz común con el contrato DestinationObject de ZAREVOA. Preserva procedencia, duración histórica estimada, categorías, pesos de prototipo, compatibilidades y campos operativos sin verificar. El catálogo permite consulta interna por ISO2. Su frontera de itinerarios públicos devuelve siempre una lista vacía; no se invoca desde la web productiva y no cambia reglas activas del Engine.

## Pruebas reproducibles y pendientes

- `python3 scripts/validate-destination-recovery.py`: PASS. Se mantienen las 22 referencias huérfanas en el archivo histórico inmutable (advertencia esperada); se resuelven en la capa conciliada, no reescribiendo la evidencia.
- `node --test tests/recovery-catalog.test.mjs`: 17/17 PASS. Carga datos reales del repositorio en el entorno de pruebas; verifica contrato y conteos, relaciones bidireccionales, evidencia de las referencias, cinco comprobaciones de identidad, integridad de módulos y bloqueo total de publicación, incluso si los datos de entrada solicitan habilitar un candidato.
- No se localizaron los paquetes originales del 7–10 diciembre ni el paquete del 18 diciembre buscando por título en la Biblioteca. No se reconstruyen a partir de cifras aisladas ni se cuentan como expansión.
- La prueba es de integración del adaptador/catálogo, no una simulación del motor productivo con Google Places ni una prueba de reservas. Próximo paso: geocodificar con fuente individual, validar accesibilidad/horarios y trayectos, probar perfiles/rutas con registros comprobados y mantener el bloqueo de producción hasta revisión.

No se agregan nuevos países ni lugares a los conteos históricos: se mejora integridad y trazabilidad. África y Oceanía siguen en pausa.
