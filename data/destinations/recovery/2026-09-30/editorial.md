# ZAREVOA · recuperación editorial 30 de septiembre de 2026

Extracto del documento ZAREVOA_expansion_4_paises_2026-09-30.md. Finlandia, Uzbekistán y Singapur; Kenia excluida del lote por pausa de África. Propuestas editoriales, no POI validados ni publicados.

## Finlandia (FI)

**Nodos y experiencias concretas:** Helsinki: fortaleza de Suomenlinna y paseo urbano; Rovaniemi: Arktikum, cruce del círculo polar y naturaleza lapona; región de los lagos: alojamiento junto al lago, sauna y actividades acuáticas o de hielo según temporada. Referencias oficiales: [Visit Finland, Helsinki](https://www.visitfinland.com/en/places-to-go/helsinki-region/helsinki-city/), [Rovaniemi](https://www.visitfinland.com/en/places-to-go/lapland/rovaniemi/), [Lakeland](https://www.visitfinland.com/en/places-to-go/lakeland/).

**Lógica del Engine:** separar actividad ártica estacional de atractivos visitables todo el año; aplicar `regional_weather_partition`, `seasonal_rules`, `journey_as_experience` y `live_access_override`. Para viaje corto, priorizar Helsinki + una sola región; reservar margen real al conectar con Laponia. Mostrar auroras como posibilidad meteorológica, jamás garantía.


## Uzbekistán (UZ)

**Nodos y experiencias concretas:** Taskent: metro y patrimonio urbano; Samarcanda: Registán, Shah-i-Zinda y Gur-e-Amir; Bujará: Poi Kalyan y Lyabi Hauz; Jiva: ciudad histórica y conjuntos de madrasas. Referencias oficiales: [Uzbekistan Travel, ciudades](https://uzbekistan.travel/en/i/uzbekistan-cities/), [arquitectura](https://uzbekistan.travel/en/architecture/), [consejos de transporte](https://uzbekistan.travel/en/i/travel-tips/).

**Lógica del Engine:** `heritage_complex_graph`, `site_depth_allocator`, `thermal_daypart_optimizer`, `journey_as_experience`. Ordenar el corredor urbano según entrada/salida y conexiones comprobadas; no comprimir cuatro ciudades en una estancia insuficiente. Aplicar ritmo menor en jornadas de traslado y pausas térmicas.


## Singapur (SG)

**Nodos y experiencias concretas:** Marina Bay: Gardens by the Bay y Supertree Grove; Chinatown; Kampong Gelam; Little India; Sentosa para un día de ocio; Mandai como alternativa de naturaleza. Referencias oficiales: [Visit Singapore, barrios](https://www.visitsingapore.com/), [Gardens by the Bay](https://www.visitsingapore.com/see-do-singapore/nature-wildlife/parks-gardens/gardens-by-the-bay/).

**Lógica del Engine:** `compact_country_mode`, `microdistrict_personality_match`, `heat_sensitive_schedule`, `destination_density_limit`, `island_access_matrix`. Agrupar por barrio y tiempo de transporte, no por una lista de iconos; proponer opciones interiores y pausas ante calor o lluvia. Sentosa y Mandai compiten por tiempo de día completo según perfil.


## Contrato de incorporación

Cada POI deberá convertirse al esquema `id,type,country,region,city,name,geo,tags,profile_weights,typical_duration,access_state,dependencies,seasonal_rules,capacity_loads,friction_effects,pricing,confidence,source_refs,last_verified`. Los campos `geo`, duración, precio, horarios, reservas y accesibilidad requieren validación individual antes de publicar; dejar `null`/estado pendiente en vez de estimaciones aparentando datos reales. Las reglas anteriores son referencias al registro global existente, no reemplazos. Antes de fusionar, comprobar identificadores, enlaces oficiales, coherencia de rutas y compatibilidad con el Engine. Estado GITHUB solo tras ruta y SHA de commit verificables.
