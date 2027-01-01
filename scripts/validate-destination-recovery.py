#!/usr/bin/env python3
"""Validate the staged historical recovery only; this is not a runtime engine test."""
from pathlib import Path
from collections import Counter
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1] / "data/destinations/recovery"
def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))

week = "2026-12-17/"
inventory = read(week + "inventario.json")
countries = inventory["paises"]
iso = {row["iso2"] for row in countries}
assert len(iso) == len(countries) == 127
assert all(re.fullmatch(r"[A-Z]{2}", row["iso2"]) and re.fullmatch(r"[0-9]{3}", row["m49"]) for row in countries)
assert len({row["m49"] for row in countries}) == 127
assert not {"TW","XK"} & iso
assert set(inventory["continentes_en_pausa"]) == {"África", "Oceanía"}
for continent, expected in {"Europa":(44,44),"Asia":(48,43),"América":(35,24)}.items():
    rows = [c for c in countries if c["continente"] == continent]
    known = [c for c in rows if c["estado_evidencia"] != "sin_evidencia_localizada"]
    assert (len(rows),len(known)) == expected
assert all(c["habilitado_publicacion"] is False for c in countries)
poi = read(week + "lugares_11_17.json")
by_id = {p["id"]:p for p in poi}
assert len(by_id) == len(poi) == 101
assert len({p["iso2"] for p in poi}) == 14
assert all(p["iso2"] in iso and p["habilitado_publicacion"] is False and p["fuente_primaria_verificada"] is None for p in poi)
assert all(p["google_place_id"] is None and p["latitud"] is None and p["longitud"] is None for p in poi)
assert len({(p["iso2"], p["ciudad_zona"].casefold(), p["nombre"].casefold()) for p in poi}) == len(poi)
modules = read(week + "modulos_17.json")
assert len({m["id"] for m in modules}) == len(modules) == 11
for m in modules:
    assert m["ejecutable"] is False
    assert all(p in by_id and by_id[p]["iso2"] == m["iso2"] for p in m["manana"] + m["tarde"])
days = read(week + "jornadas_reportadas.json")
assert len(days) == 7 and sum(d["poi_recuperados"] for d in days) == len(poi)
for d in days:
    rows = [p for p in poi if p["fecha_informe"] == d["fecha"]]
    assert len(rows) == d["poi_recuperados"] and {p["iso2"] for p in rows} == set(d["iso2"])
    assert d["archivo_original_verificado"] is False and "registro_ejecucion" not in d
manifest = read(week + "provenance.json")["original_reconstruction_manifest"]
for f in ["inventario.json","lugares_11_17.json","modulos_17.json","reglas_engine_reportadas.json"]:
    assert hashlib.sha256((ROOT / week / f).read_bytes()).hexdigest() == manifest[f]
rules = read(week + "reglas_engine_reportadas.json")
assert len(rules) == 8 and all(r["implementada"] is None for r in rules)
catalog = read("reglas-globales-pendientes.json")["rules"]
assert len({r["id"] for r in catalog}) == len(catalog) == 56
assert all(r["implemented"] is None and r["enabled"] is False for r in catalog)
bcn = read("barcelona/poi.json")
clusters = read("barcelona/clusters.json")
profiles = read("barcelona/profiles.json")
ids = {p["poi_id"] for p in bcn}
cluster_ids = {c["cluster_id"] for c in clusters}
assert len(ids) == len(bcn) == 89 and len(cluster_ids) == len(clusters) == 20
assert len({p["profile_id"] for p in profiles}) == 5
assert all(p["iso2"] == "ES" and p["habilitado_publicacion"] is False and p["fuente_primaria_verificada"] is None for p in bcn)
def refs(value):
    return [r for r in (value or "").split("|") if r]
for p in bcn:
    assert set(refs(p["compatible_poi_ids"])) <= ids
for cluster in clusters:
    assert cluster["ejecutable"] is False and set(refs(cluster["poi_ids"])) <= ids
actual = {(p["poi_id"],r) for p in bcn for r in refs(p["cluster_ids"]) if r not in cluster_ids}
known = {(x["poi_id"],x["cluster_id"]) for x in read("barcelona/provenance.json")["unresolved_cluster_refs"]}
assert actual == known and len(known) == 22
index = read("inventory-index.json")
assert {c["iso2"] for c in index["countries"]} == iso and len(index["countries"]) == 127
assert all(c["runtime_integration_verified"] is False and c["approved_for_publication"] is False for c in index["countries"])
counts = Counter(p["iso2"] for p in poi)
assert all(c["recovered_week_pois"] == counts[c["iso2"]] and c["recovered_bcn_pois"] == (89 if c["iso2"] == "ES" else 0) for c in index["countries"])
assert sum(c["editorial_recovered"] for c in index["countries"]) == 3
print("PASS: 127 ISO/M49, 101 weekly candidate POIs, 11 modules, 7 daily reports, 4 original digests, 89 Barcelona candidates, 20 clusters, 5 profiles, 56+8 reported rules, publication disabled.")
print("KNOWN WARNING: 22 unresolved Barcelona POI-to-cluster references. Runtime integration NOT tested or enabled.")
