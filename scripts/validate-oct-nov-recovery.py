#!/usr/bin/env python3
"""Validate archival report evidence. Does not validate locations or enable runtime."""
from pathlib import Path
from collections import Counter, defaultdict
from datetime import date, timedelta
import json
import re
import unicodedata

root = Path(__file__).resolve().parents[1]
archive = root / "data/destinations/recovery/2026-10_to_2026-11"
read = lambda path: json.loads(path.read_text(encoding="utf-8"))
ledger = read(archive / "report-register.json")
reports = ledger["reports"]
dates = [(date(2026,10,1)+timedelta(days=i)).isoformat() for i in range(61)]
assert [r["date"] for r in reports] == dates
by_date = {r["date"]:r for r in reports}
by_country=defaultdict(list)
for r in reports:
    assert r["source_report_utc"].startswith(r["date"]+"T")
    assert r["source_type"]=="recovered_conversation_report"
    assert not any(r[field] for field in ("original_archive_verified","original_dataset_recovered","operationally_verified","approved_for_publication"))
    assert len(set(r["country_codes"]))==len(r["country_codes"])
    assert all(re.fullmatch("[A-Z]{2}", c) for c in r["country_codes"])
    for c in r["country_codes"]: by_country[c].append(r["date"])
    if r["country_counts"] is not None:
        assert set(r["country_counts"])==set(r["country_codes"])
        assert sum(r["country_counts"].values()) == r["reported_daily_places"]
    if r["reported_daily_places"] is None: assert r["reported_daily_places_qualifier"]
assert by_date["2026-10-02"]["status"]=="reported_metadata_duplicate_hold"
assert by_date["2026-10-22"]["country_codes"]==["HU","NI"]
assert [(by_date[d]["reported_daily_places"],by_date[d]["reported_cumulative_places"]) for d in dates[-3:]]==[(54,142),(30,180),(27,207)]
assert "conflict" in by_date["2026-11-29"]["notes"].lower()

mentions=[]
for month in ("2026-10","2026-11"):
    rows=read(archive / ("named-mentions-"+month+".json"))["records"]
    assert all(x["date"].startswith(month) for x in rows)
    mentions.extend(rows)
ids={x["id"] for x in mentions}
normalize=lambda s:unicodedata.normalize("NFC",s).casefold()
keys={(x["date"],x["country_code"],normalize(x["zone"]),normalize(x["reported_name"])) for x in mentions}
assert len(mentions)==len(ids)==len(keys)
for x in mentions:
    r=by_date[x["date"]]
    assert x["country_code"] in r["country_codes"] and x["source_report_utc"] == r["source_report_utc"]
    assert x["zone"].strip() and x["reported_name"].strip()
    assert x["type"]=="unclassified_report_mention"
    assert all(x[k] is None for k in ["original_record_id","duration_minutes","category","exertion","lat","lng","google_place_id"])
    assert not any(x[k] for k in ["operationally_verified","approved_for_publication","executable"])
circuits=read(archive / "circuit-summaries.json")["records"]
assert len({c["id"] for c in circuits})==len(circuits)
for c in circuits:
    assert c["country_code"] in by_date[c["date"]]["country_codes"]
    assert c["source_report_utc"] == by_date[c["date"]]["source_report_utc"]
    assert isinstance(c["duration_days"],int) and c["duration_days"]>0
    assert c["day_by_day"] is None and not any(c[k] for k in ("transport_verified","executable","approved_for_publication"))
rules=read(root / "engine/rules/recovery/oct-nov-2026-reported.json")
baseline=read(root / "data/destinations/recovery/reglas-globales-pendientes.json")["rules"]
baseline_ids={r["id"].casefold() for r in baseline}
for r in rules["reported_labels"]:
    assert r["id"] in by_date[r["source_date"]]["reported_rule_labels"]
    assert r["source_report_utc"]==by_date[r["source_date"]]["source_report_utc"]
    assert r["already_in_september_reported_registry"]==(r["id"].casefold() in baseline_ids)
    assert r["enabled"] is False and r["implemented"] is None
for r in rules["reported_theme_summaries"]:
    assert r["date"] in by_date and r["source_report_utc"]==by_date[r["date"]]["source_report_utc"]
    assert r["topics"] and r["enabled"] is False and r["implemented"] is None
assert len({r["id"] for r in rules["reported_labels"]})==len(rules["reported_labels"])
mc,cc=Counter(r["date"] for r in mentions),Counter(r["date"] for r in circuits)
for r in reports:
    assert r["recovered_named_mentions"]==mc[r["date"]]
    assert r["recovered_circuit_summaries"]==cc[r["date"]]
inventory=read(root / "data/destinations/recovery/inventory-index.json")
scope={r["iso2"] for r in inventory["countries"]}
previous=read(root / "data/destinations/recovery/reports-20261207-10-18-19.json")["evidence_overlay"]
for name,x in ledger["priority_overlay"]["regions"].items():
    old=previous["priority_regions"][name]
    assert x["total"]==old["total"] and x["prior_evidence_count"]==old["identified_with_supplement"]
    assert x["additional_report_evidence"]==[c for c in old["pending"] if c in by_country]
    assert x["pending"]==[c for c in old["pending"] if c not in by_country]
    assert x["identified_with_oct_nov"]==x["prior_evidence_count"]+len(x["additional_report_evidence"])
assert ledger["priority_overlay"]["prior"]==previous["identified_after"]
assert ledger["priority_overlay"]["now"]==sum(x["identified_with_oct_nov"] for x in ledger["priority_overlay"]["regions"].values())
for c in ledger["country_report_index"]:
    assert c["date_reports"]==by_country[c["country_code"]]
    assert c["within_priority_inventory"]==(c["country_code"] in scope)
    assert c["named_mentions"]==sum(x["country_code"]==c["country_code"] for x in mentions)
    assert c["operationally_verified"] is False and c["approved_for_publication"] is False
assert {r["country_code"] for r in ledger["country_report_index"]}==set(by_country)
s=ledger["summary"]
expected={
    "report_days":len(reports),"report_days_with_named_mentions":len(mc),
    "report_days_metadata_only":len(reports)-len(mc),
    "reported_count_exact_days":sum(r["reported_daily_places"] is not None for r in reports),
    "reported_count_qualified_days":sum(r["reported_daily_places"] is None for r in reports),
    "reported_archive_names":sum(r["reported_archive_name"] is not None for r in reports),
    "original_archives_recovered":0,"distinct_country_codes_in_reports":len(by_country),
    "country_codes_in_priority_inventory":len(scope.intersection(by_country)),
    "countries_with_repeat_reports":sum(len(d)>1 for d in by_country.values()),
    "named_mentions":len(mentions),"countries_with_named_mentions":len({x["country_code"] for x in mentions}),
    "reported_circuit_summaries":len(circuits),"rule_labels_recovered":len(rules["reported_labels"]),
    "rule_labels_already_in_baseline":sum(r["already_in_september_reported_registry"] for r in rules["reported_labels"]),
    "report_theme_summaries":len(rules["reported_theme_summaries"]),
    "normalized_candidates_existing":276,"normalized_candidates_new":0}
assert s==expected
print(f"PASS: {len(reports)}/61 dated reports, {len(by_country)} country codes, {len(mentions)} archival mentions, {len(circuits)} circuit summaries, {len(rules['reported_labels'])} inactive rule labels, {ledger['priority_overlay']['now']}/127 historical evidence.")
print("No originals certified; no operational checks, public recommendations or deployed changes. Duplicate detection limited to exact mention keys within dated reports.")
