/**
 * Candidate-only importer. Reads the recovery data without enabling any place,
 * itinerary or rule. Operational approval must be a separate future integration.
 */
export const SCHEMA_VERSION = 1;
export const RECOVERY_FILES = Object.freeze({
  inventory: "2026-12-17/inventario.json",
  weekly: "2026-12-17/lugares_11_17.json",
  modules: "2026-12-17/modulos_17.json",
  bcn: "barcelona/poi.json",
  groups: "barcelona/clusters.json",
  identity: "barcelona/identity-verification-20270101.json",
  supplemental: "reports-20261207-10-18-19.json",
});

function requireData(ok, message) {
  if (!ok) throw new TypeError(message);
}
const split = value => typeof value === "string" ? value.split("|").filter(Boolean) : [];
const idText = x => typeof x === "string" && x.trim().length > 0;
const sort = values => [...values].sort();
const key = (poiId, groupId) => JSON.stringify([poiId, groupId]);
const basePath = "data/destinations/recovery/";
function indexed(rows, field, label) {
  requireData(Array.isArray(rows), label + " must be an array");
  const map = new Map();
  for (const row of rows) {
    requireData(row && idText(row[field]) && !map.has(row[field]), label + ": empty or duplicate " + field);
    map.set(row[field], row);
  }
  return map;
}

export function reconcileBarcelonaGroups(pois, groups) {
  const poiById = indexed(pois, "poi_id", "Barcelona POIs");
  const groupById = indexed(groups, "cluster_id", "Barcelona groups");
  const poiRefs = new Set();
  const clusterRefs = new Set();
  const relations = new Map();
  const add = (poiId, groupId) => {
    requireData(poiById.has(poiId), "Unknown Barcelona POI " + poiId);
    requireData(idText(groupId), "Empty cluster ID");
    if (!relations.has(groupId)) relations.set(groupId, new Set());
    relations.get(groupId).add(poiId);
  };
  for (const p of pois) for (const g of split(p.cluster_ids)) {
    poiRefs.add(key(p.poi_id, g)); add(p.poi_id, g);
  }
  for (const g of groups) {
    if (!relations.has(g.cluster_id)) relations.set(g.cluster_id, new Set());
    for (const p of split(g.poi_ids)) {
      clusterRefs.add(key(p, g.cluster_id)); add(p, g.cluster_id);
    }
  }
  const toRelation = p => {
    const [poi_id, cluster_id] = JSON.parse(p);
    return { poi_id, cluster_id };
  };
  const missing = sort([...poiRefs].filter(k => !groupById.has(JSON.parse(k)[1]))).map(toRelation);
  const onlyPoi = sort([...poiRefs].filter(k => groupById.has(JSON.parse(k)[1]) && !clusterRefs.has(k))).map(toRelation);
  const onlyCluster = sort([...clusterRefs].filter(k => !poiRefs.has(k))).map(toRelation);
  const reconciled = sort(relations.keys()).map(cluster_id => {
    const original = groupById.get(cluster_id);
    return {
      cluster_id,
      name: original?.name ?? null,
      source_logic: original?.logic ?? null,
      source_duration_minutes: original?.ideal_duration_minutes ?? null,
      source_daypart: original?.best_time_of_day ?? null,
      // Keep all explicitly declared affiliations, but never infer a route.
      status: original ? "original_definition_with_reconciled_memberships" : "reconstructed_from_poi_references",
      poi_ids: sort(relations.get(cluster_id)),
      source_definition: original ? basePath + RECOVERY_FILES.groups : null,
      source_memberships: [{path: basePath + RECOVERY_FILES.bcn}, ...(original ? [{path: basePath + RECOVERY_FILES.groups}] : [])],
      membership_evidence: sort(relations.get(cluster_id)).map(poi_id => ({
        poi_id,
        declared_by_poi: poiRefs.has(key(poi_id, cluster_id)),
        declared_by_group: clusterRefs.has(key(poi_id, cluster_id)),
      })),
      executable: false,
      operationally_validated: false,
    };
  });
  return { groups: reconciled, missingReferences: missing, poiOnlyReferences: onlyPoi, groupOnlyReferences: onlyCluster };
}

const weightingFields = ["culture","architecture","gastronomy","beach","nightlife","photography","family","romance","local_experience"];
const riskFields = ["coordinates","access","hours","price","availability","transport","safety"];
function candidate(row, type, identity, groupMembership) {
  const bcn = type === "bcn";
  const supplemental = type === "supplemental";
  const id = bcn ? row.poi_id : row.id;
  const name = bcn || supplemental ? row.name : row.nombre;
  const minutes = supplemental ? row.estimated_minutes : bcn ? row.duration_ideal_minutes : row.duracion_estimada_min;
  requireData(idText(id) && idText(name), "Missing POI identity");
  requireData((Number.isFinite(minutes) && minutes > 0) || (supplemental && minutes === null), "Invalid historical duration: " + id);
  // Do not promote the source's prototype_validated or historical labels to an operational verdict.
  const refs = [{path: basePath + (supplemental ? RECOVERY_FILES.supplemental : bcn ? RECOVERY_FILES.bcn : RECOVERY_FILES.weekly), record_id: id, status: supplemental ? "recovered_conversation_report" : "historical", ...(supplemental ? {report_utc:row.source_report_utc,original_artifact_verified:false} : {})}];
  if (identity) refs.push({url: identity.source_url, checked_on: identity.checked_on, status: "identity_and_address_only"});
  return {
    id, type: bcn ? row.type : "poi",
    country: supplemental ? row.country_code : row.iso2,
    country_code_type: supplemental ? row.code_type : "ISO2",
    region: null,
    city: bcn && row.zone !== "Outside Barcelona" ? "Barcelona" : null,
    zone: bcn || supplemental ? row.zone : row.ciudad_zona,
    name,
    geo: {lat: null, lng: null, address: identity?.address ?? null, address_kind: identity?.address_kind ?? null, google_place_id: null},
    tags: supplemental ? [] : bcn ? split(row.categories) : [row.categoria],
    profile_weights: bcn ? Object.fromEntries(weightingFields.map(k => [k, row[k] ?? null])) : {},
    typical_duration: {minutes, status: minutes === null ? "not_reported" : "historical_estimate"},
    access_state: "unverified",
    dependencies: [],
    seasonal_rules: [],
    capacity_loads: {historical_intensity: supplemental ? row.historical_intensity : bcn ? row.physical_intensity : row.exigencia},
    friction_effects: {},
    pricing: {amount: null, currency: null, historical_band: bcn ? row.budget_band : null},
    source_refs: refs,
    last_verified: null,
    confidence: {state: identity ? "identity_and_address_only" : "historical_candidate", operationally_verified: false},
    checks: Object.fromEntries(riskFields.map(k => [k, "unverified"])),
    identity_verified_on: identity?.checked_on ?? null,
    historical_cluster_ids: groupMembership ?? [],
    historical_compatible_poi_ids: bcn ? split(row.compatible_poi_ids) : [],
    approved_for_publication: false,
    executable: false,
  };
}

export function buildRecoveryCatalog({inventory, weekly, modules, bcn, groups, identity, supplemental}) {
  const iso = indexed(inventory?.paises, "iso2", "Inventory");
  const bcnId = indexed(bcn, "poi_id", "Barcelona POIs");
  const weekId = indexed(weekly, "id", "Weekly POIs");
  const supplementalRows = supplemental?.records ?? [];
  indexed(supplementalRows, "id", "Supplemental report rows");
  const specialCodes = new Set((inventory.destinos_especiales ?? []).map(r=>r.codigo));
  for (const row of supplementalRows) {
    requireData((row.code_type === "ISO2" && iso.has(row.country_code)) || (row.code_type === "special_non_iso" && row.country_code === "XK" && specialCodes.has(row.country_code)), "Unknown or mislabeled supplemental country");
    requireData(idText(row.zone) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(row.source_report_utc) && row.source_type === "recovered_conversation_report" && row.original_artifact_verified === false, "Invalid recovered report provenance");
    requireData(row.historical_intensity === null || ["Baja","Media","Alta"].includes(row.historical_intensity), "Invalid reported intensity");
  }
  const reconciliation = reconcileBarcelonaGroups(bcn, groups);
  const memberIndex = new Map();
  for (const group of reconciliation.groups) for (const p of group.poi_ids) {
    if (!memberIndex.has(p)) memberIndex.set(p, []);
    memberIndex.get(p).push(group.cluster_id);
  }
  requireData(typeof identity?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(identity.date), "Identity date missing");
  const identityById = indexed(identity.records, "poi_id", "Identity checks");
  for (const [id, row] of identityById) {
    requireData(bcnId.has(id) && row.name === bcnId.get(id).name && idText(row.address) && /^https:\/\//i.test(row.source_url), "Invalid identity evidence " + id);
  }
  const records = [
    ...weekly.map(row => candidate(row, "weekly", null, [])),
    ...supplementalRows.map(row => candidate(row, "supplemental", null, [])),
    ...bcn.map(row => candidate(row, "bcn", identityById.has(row.poi_id) ? {...identityById.get(row.poi_id), checked_on: identity.date} : null, memberIndex.get(row.poi_id) ?? [])),
  ];
  const allIds = indexed(records, "id", "Normalized candidates");
  for (const row of records) requireData(iso.has(row.country) || (row.country_code_type === "special_non_iso" && row.country === "XK"), "Unknown country " + row.country);
  for (const p of bcn) for (const id of split(p.compatible_poi_ids)) requireData(bcnId.has(id), "Unknown compatible POI " + id);
  indexed(modules, "id", "Itinerary modules");
  const normalizedModules = modules.map(m => {
    const ids = [...m.manana, ...m.tarde];
    requireData(iso.has(m.iso2) && ids.every(id => weekId.has(id) && allIds.get(id).country === m.iso2), "Invalid module membership " + m.id);
    return {id: m.id, country: m.iso2, zone: m.zona, morning: [...m.manana], afternoon: [...m.tarde], evening: [], historical_afternoon_note: m.tarde_texto, executable: false, approved_for_publication: false};
  });
  return {schema_version: SCHEMA_VERSION, records, groups: reconciliation.groups, modules: normalizedModules, reconciliation};
}

/** Inject a file loader (Node, browser, or future integration tests). No production wiring. */
export async function loadRecoveryCatalog(loadJson) {
  requireData(typeof loadJson === "function", "A JSON loader is required");
  const values = await Promise.all(Object.entries(RECOVERY_FILES).map(async ([key,path]) => [key, await loadJson(basePath + path)]));
  return buildRecoveryCatalog(Object.fromEntries(values));
}

/** Internal QA only: candidates must not be shown as executable recommendations. */
export function getCandidates(catalog, iso2) {
  requireData(/^[A-Z]{2}$/.test(iso2), "Use an uppercase ISO2 code");
  return catalog.records.filter(p => p.country === iso2).map(p => structuredClone(p));
}

/** Fail-closed boundary: historical importer never supplies public itinerary entries. */
export function getPublicItineraryCandidates() {
  return [];
}
