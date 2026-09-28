/**
 * ZAREVOA ENGINE — GLOBAL RULE REGISTRY
 * Version: 1.0.0
 *
 * Reglas globales del motor de planificación.
 * Los destinos aportan datos; el motor aplica estas reglas.
 */

const ZAREVOA_RULE_REGISTRY = {
  version: "1.0.0",

  rules: {
    ANCHOR_EXPERIENCE: {
      enabled: true,
      description:
        "Protege las experiencias principales del viaje y organiza el itinerario alrededor de ellas."
    },

    DEPENDENCY_GRAPH: {
      enabled: true,
      description:
        "Controla dependencias entre actividades, reservas, traslados y horarios."
    },

    ACCESS_STATE: {
      enabled: true,
      description:
        "Evalúa si una actividad es accesible, condicionada, incierta o no recomendable."
    },

    CONFIDENCE_SCORE: {
      enabled: true,
      description:
        "Asigna un nivel de confianza según la calidad y vigencia de la información disponible."
    },

    TRAVEL_FRICTION: {
      enabled: true,
      description:
        "Penaliza traslados excesivos, cambios innecesarios y combinaciones logísticamente débiles."
    },

    DAY_CAPACITY: {
      enabled: true,
      description:
        "Evita sobrecargar cada jornada considerando tiempo activo, ritmo y desplazamientos."
    },

    INTEGRAL_VALIDATION: {
      enabled: true,
      description:
        "Valida coherencia geográfica, temporal, logística y operativa antes de aprobar el itinerario."
    }
  }
};

window.ZAREVOA_RULE_REGISTRY = ZAREVOA_RULE_REGISTRY;
