import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { buildRecoveryCatalog, getCandidates, getPublicItineraryCandidates, loadRecoveryCatalog, RECOVERY_FILES, reconcileBarcelonaGroups } from "../engine/destinations/recovery-catalog.mjs";
const root = new URL("../", import.meta.url);
const read = async path => JSON.parse(await fs.readFile(new URL(path, root), "utf8"));
const files = Object.fromEntries(await Promise.all(Object.entries(RECOVERY_FILES).map(async ([k,p]) => [k,await read("data/destinations/recovery/"+p)])));
const catalog = buildRecoveryCatalog(files);
const copy = () => structuredClone(files);

test("loads actual checked-in sources via injected loader", async () => {
  assert.deepEqual(await loadRecoveryCatalog(read), catalog);
});
test("276 unique candidates across 26 ISO countries, Kosovo separately, and 11 modules", () => {
  assert.equal(catalog.records.length,276);
  assert.equal(new Set(catalog.records.map(p=>p.id)).size,276);
  assert.equal(new Set(catalog.records.map(p=>p.country)).size,27);
  assert.equal(catalog.modules.length,11);
});
test("schema includes all DestinationObject contract fields", () => {
  const fields = ["id","type","country","region","city","name","geo","tags","profile_weights","typical_duration","access_state","dependencies","seasonal_rules","capacity_loads","friction_effects","pricing","confidence","source_refs","last_verified"];
  for (const row of catalog.records) for (const field of fields) assert.ok(Object.hasOwn(row,field), row.id + ":" + field);
});
test("source historical estimated durations, pricing and confidence are not operational facts", () => {
  for (const p of catalog.records) {
    assert.equal(p.typical_duration.status, p.typical_duration.minutes === null ? "not_reported" : "historical_estimate");
    assert.equal(p.geo.lat,null); assert.equal(p.geo.lng,null);
    assert.equal(p.geo.google_place_id,null);
    assert.equal(p.pricing.amount,null);
    assert.equal(p.pricing.currency,null);
    assert.equal(p.last_verified,null);
    assert.equal(p.access_state,"unverified");
    assert.equal(p.confidence.operationally_verified,false);
    assert.ok(Object.values(p.checks).every(x=>x==="unverified"));
  }
});
test("preserves 20 original groups and reconstructs exactly 15 missing IDs", () => {
  assert.equal(catalog.groups.length,35);
  const orig = catalog.groups.filter(g=>g.source_definition);
  const reconstructed = catalog.groups.filter(g=>!g.source_definition);
  assert.equal(orig.length,20); assert.equal(reconstructed.length,15);
  for (const g of reconstructed) {
    assert.equal(g.name,null);
    assert.equal(g.source_duration_minutes,null);
    assert.equal(g.source_daypart,null);
    assert.ok(g.membership_evidence.every(x=>x.declared_by_poi && !x.declared_by_group));
  }
});
test("22 missing links and 6 asymmetric source declarations trace exactly to source", () => {
  assert.equal(catalog.reconciliation.missingReferences.length,22);
  assert.equal(catalog.reconciliation.poiOnlyReferences.length,4);
  assert.equal(catalog.reconciliation.groupOnlyReferences.length,2);
  const known = new Set(files.groups.map(g=>g.cluster_id));
  const missing = files.bcn.flatMap(p=>p.cluster_ids.split("|").filter(id=>id&&!known.has(id)).map(cluster_id=>JSON.stringify([p.poi_id,cluster_id])));
  assert.deepEqual(new Set(catalog.reconciliation.missingReferences.map(x=>JSON.stringify([x.poi_id,x.cluster_id]))),new Set(missing));
});
test("every POI-cluster relation is resolved in both directions, with no invented affiliation", () => {
  const actual=new Set();
  for(const g of catalog.groups)for(const p of g.membership_evidence){
    assert.ok(p.declared_by_poi || p.declared_by_group);
    assert.ok(catalog.records.find(x=>x.id===p.poi_id).historical_cluster_ids.includes(g.cluster_id));
    actual.add(JSON.stringify([p.poi_id,g.cluster_id]));
  }
  const expected = new Set([
    ...files.bcn.flatMap(p=>p.cluster_ids.split("|").filter(Boolean).map(id=>JSON.stringify([p.poi_id,id]))),
    ...files.groups.flatMap(g=>g.poi_ids.split("|").filter(Boolean).map(id=>JSON.stringify([id,g.cluster_id])))
  ]);
  assert.deepEqual(actual,expected);
  for (const p of catalog.records)for (const g of p.historical_cluster_ids) assert.ok(catalog.groups.find(x=>x.cluster_id===g).poi_ids.includes(p.id));
});
test("saved reconciliation artifact reproducible without changing source data", async () => {
  const artifact=await read("data/destinations/recovery/barcelona/reconciliation-20270101.json");
  for(const key of ["groups","missingReferences","poiOnlyReferences","groupOnlyReferences"]) assert.deepEqual(artifact[key],catalog.reconciliation[key]);
});
test("5 verified identity/address entries are distinct and not marked operational", () => {
  const verified = catalog.records.filter(p=>p.identity_verified_on!==null);
  assert.equal(verified.length,5);
  for (const p of verified){
    assert.equal(p.identity_verified_on,"2027-01-01");
    assert.match(p.geo.address,/Barcelona/);
    assert.equal(p.source_refs.filter(r=>r.status==="identity_and_address_only").length,1);
    assert.equal(p.approved_for_publication,false);
  }
  for(const p of catalog.records.filter(p=>p.identity_verified_on===null)) assert.equal(p.geo.address,null);
});
test("country query is scoped, no guessing for missing country and no scope contamination", () => {
  assert.equal(getCandidates(catalog,"ES").length,89);
  assert.equal(getCandidates(catalog,"BT").length,9);
  assert.equal(getCandidates(catalog,"AF").length,4);
  assert.equal(getCandidates(catalog,"KP").length,0);
  assert.throws(()=>getCandidates(catalog,"spain"), /ISO2/);
  const list=getCandidates(catalog,"ES");list[0].name="mutated";
  assert.notEqual(getCandidates(catalog,"ES")[0].name,"mutated");
});
test("all historical places, groups and itineraries fail closed for public execution", () => {
  for (const p of catalog.records) assert.ok(!p.approved_for_publication&&!p.executable);
  for (const g of catalog.groups) assert.ok(!g.executable&&!g.operationally_validated);
  for (const m of catalog.modules) assert.ok(!m.executable&&!m.approved_for_publication);
  assert.deepEqual(getPublicItineraryCandidates(catalog),[]);
  const poisoned=copy(); poisoned.bcn[0].habilitado_publicacion=true;
  const untrusted=buildRecoveryCatalog(poisoned);
  assert.ok(untrusted.records.every(x=>x.approved_for_publication===false));
  assert.deepEqual(getPublicItineraryCandidates(untrusted),[]);
});
test("reject duplicate IDs", () => {
  const v=copy();v.weekly.push(v.weekly[0]);
  assert.throws(()=>buildRecoveryCatalog(v),/duplicate/);
});
test("reject unknown country", () => {
  const v=copy();v.weekly[0].iso2="ZZ";
  assert.throws(()=>buildRecoveryCatalog(v),/Unknown country/);
});
test("reject unknown group POI rather than fabricating it", () => {
  const v=copy();v.groups[0].poi_ids+="|NOT-REAL";
  assert.throws(()=>reconcileBarcelonaGroups(v.bcn,v.groups),/Unknown Barcelona POI/);
});
test("reject module cross-country mismatch", () => {
  const v=copy();v.modules[0].iso2="ES";
  assert.throws(()=>buildRecoveryCatalog(v),/Invalid module membership/);
});
test("reject unverified identity substitution", () => {
  const v=copy();v.identity.records[0].name="wrong place";
  assert.throws(()=>buildRecoveryCatalog(v),/Invalid identity evidence/);
});
test("reject negative historical duration", () => {
  const v=copy();v.weekly[0].duracion_estimada_min=-10;
  assert.throws(()=>buildRecoveryCatalog(v),/Invalid historical duration/);
});

test("six recovered conversations add 86 traceable rows, including 8 special XK records", () => {
  const rows=files.supplemental.records;
  assert.equal(rows.length,86);
  assert.equal(rows.filter(r=>r.code_type==="special_non_iso").length,8);
  assert.equal(new Set(rows.map(r=>r.country_code)).size,12);
  const reportCounts=Object.fromEntries(files.supplemental.reports.map(r=>[r.date,r.recovered_rows]));
  assert.deepEqual(reportCounts,{"2026-12-07":15,"2026-12-08":16,"2026-12-09":17,"2026-12-10":17,"2026-12-18":10,"2026-12-19":11});
  for (const report of files.supplemental.reports) {
    const matched=rows.filter(r=>r.source_report_utc===report.source_report_utc);
    assert.equal(matched.length,report.recovered_rows);
    assert.deepEqual([...new Set(matched.map(r=>r.country_code))],report.countries);
    assert.equal(report.original_artifact_verified,false);
  }
  const recovered=catalog.records.filter(r=>r.source_refs[0].status==="recovered_conversation_report");
  assert.equal(recovered.length,86);
  for(const p of recovered) {
    const row=rows.find(r=>r.id===p.id);
    assert.equal(p.source_refs[0].report_utc,row.source_report_utc);
    assert.equal(p.source_refs[0].original_artifact_verified,false);
    assert.equal(p.typical_duration.minutes,row.estimated_minutes);
    assert.equal(p.capacity_loads.historical_intensity,row.historical_intensity);
  }
  assert.equal(getCandidates(catalog,"XK").length,8);
  assert.equal(recovered.filter(r=>r.typical_duration.minutes===null).length,1);
  assert.equal(recovered.find(r=>r.typical_duration.minutes===null).name,"Archipiélago");
  assert.equal(rows.filter(r=>r.historical_intensity===null).length,16);
  assert.equal(new Set(catalog.records.map(r=>JSON.stringify([r.country,r.zone,r.name].map(v=>String(v).normalize("NFC").toLowerCase())))).size,276);
});
test("new evidence overlay is derived without changing historical inventory", () => {
  const index=files.supplemental.evidence_overlay;
  assert.equal(index.identified_before,111);
  assert.equal(index.identified_after,115);
  for(const [continent,info] of Object.entries(index.priority_regions)) {
    const pending=files.inventory.paises.filter(r=>r.continente===continent && r.estado_evidencia==="sin_evidencia_localizada");
    const codes=new Set(files.supplemental.records.map(r=>r.country_code));
    const added=pending.filter(r=>codes.has(r.iso2)).map(r=>r.iso2);
    assert.deepEqual(info.additional_report_evidence,added);
    assert.deepEqual(info.pending,pending.filter(r=>!codes.has(r.iso2)).map(r=>r.iso2));
    assert.equal(info.identified_with_supplement,info.previously_identified+added.length);
  }
});
test("supplement cannot promote unverified rows or mislabel Kosovo",()=>{
  const v=copy();v.supplemental.records[0].approved_for_publication=true;
  v.supplemental.records[0].operationally_verified=true;
  const c=buildRecoveryCatalog(v);
  assert.ok(c.records.every(r=>!r.approved_for_publication&&!r.executable));
  assert.deepEqual(getPublicItineraryCandidates(c),[]);
  const bad=copy();bad.supplemental.records.find(r=>r.country_code==="XK").code_type="ISO2";
  assert.throws(()=>buildRecoveryCatalog(bad),/mislabeled supplemental country/);
});
test("invalid supplemental date, intensity, duration and duplicate ID are rejected",()=>{
  const bad=copy();bad.supplemental.records[0].source_report_utc="unknown";
  assert.throws(()=>buildRecoveryCatalog(bad),/provenance/);
  const bad2=copy();bad2.supplemental.records[0].historical_intensity="unverified claim";
  assert.throws(()=>buildRecoveryCatalog(bad2),/intensity/);
  const bad3=copy();bad3.supplemental.records[0].estimated_minutes=-1;
  assert.throws(()=>buildRecoveryCatalog(bad3),/duration/);
  const bad4=copy();bad4.supplemental.records.push(bad4.supplemental.records[0]);
  assert.throws(()=>buildRecoveryCatalog(bad4),/duplicate/);
});
