import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FIXED_COMMIT = 'ddd550408a472d40ebca4a74508924eac71d6b5a'
const WORKBOOK_PATH = 'outputs/20260721_update/GDPR Fine Summary.xlsx'
const sourceRoot = process.env.GDPR_PRIVATE_ROOT
  ? path.resolve(process.env.GDPR_PRIVATE_ROOT)
  : path.resolve(ROOT, '../GDPR-Fine-Summary')
const outputPath = process.env.GDPR_PUBLIC_OUTPUT
  ? path.resolve(process.env.GDPR_PUBLIC_OUTPUT)
  : path.join(ROOT, 'data/gdpr-reference.json')
const blobRef = `${FIXED_COMMIT}:${WORKBOOK_PATH}`

function git(args) {
  return execFileSync('git', ['-C', sourceRoot, ...args], { encoding: 'utf8' }).trim()
}

git(['cat-file', '-e', blobRef])
const workbook = execFileSync('git', ['-C', sourceRoot, 'show', blobRef], { maxBuffer: 20 * 1024 * 1024 })

const python = String.raw`
import datetime
import io
import json
import re
import sys
from openpyxl import load_workbook

COUNTRY_CODES = {
    "AUSTRIA": "AT", "BELGIUM": "BE", "BULGARIA": "BG", "CROATIA": "HR",
    "CYPRUS": "CY", "CZECH REPUBLIC": "CZ", "DENMARK": "DK", "ESTONIA": "EE",
    "FINLAND": "FI", "FRANCE": "FR", "GERMANY": "DE", "GREECE": "GR",
    "HUNGARY": "HU", "ICELAND": "IS", "IRELAND": "IE", "ITALY": "IT",
    "LATVIA": "LV", "LIECHTENSTEIN": "LI", "LITHUANIA": "LT", "LUXEMBOURG": "LU",
    "MALTA": "MT", "NETHERLANDS": "NL", "THE NETHERLANDS": "NL", "NORWAY": "NO",
    "POLAND": "PL", "PORTUGAL": "PT", "ROMANIA": "RO", "SLOVAKIA": "SK",
    "SLOVENIA": "SI", "SPAIN": "ES", "SWEDEN": "SE", "UNITED KINGDOM": "GB",
}

def text(value):
    return "" if value is None else str(value).strip()

def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", text(value).lower()).strip("-")

def date_value(value):
    if isinstance(value, (datetime.datetime, datetime.date)):
        return value.isoformat()[:10], "day"
    raw = text(value)
    if re.fullmatch(r"\d{4}", raw):
        return raw, "year"
    match = re.search(r"(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})", raw)
    if match:
        return f"{int(match.group(1)):04d}-{int(match.group(2)):02d}-{int(match.group(3)):02d}", "day"
    return (raw or None), "unknown" if raw else "unknown"

def amount_value(value):
    raw = text(value)
    if not raw or raw.lower() in {"nan", "n/a", "unknown", "-"}:
        return None
    compact = re.sub(r"[^0-9,.-]", "", raw)
    if not compact or not re.search(r"\d", compact):
        return None
    if "," in compact and "." in compact:
        if compact.rfind(",") > compact.rfind("."):
            compact = compact.replace(".", "").replace(",", ".")
        else:
            compact = compact.replace(",", "")
    elif "," in compact:
        tail = compact.rsplit(",", 1)[-1]
        compact = compact.replace(",", ".") if len(tail) == 2 else compact.replace(",", "")
    try:
        return int(round(float(compact) * 100))
    except ValueError:
        return None

def clean_description(value):
    return re.sub(r"<[^>]+>", "", text(value)).strip()

workbook = load_workbook(io.BytesIO(sys.stdin.buffer.read()), read_only=True, data_only=True)
if workbook.sheetnames != ["Sheet1"]:
    raise SystemExit(json.dumps({"error": "unexpected sheets", "sheets": workbook.sheetnames}))
rows = list(workbook.worksheets[0].iter_rows(values_only=True))
header = [text(value) for value in rows[0]]
while header and not header[-1]:
    header.pop()
index = {name: position for position, name in enumerate(header)}
required = ["ETid", "Country", "DPA", "Date", "Fine Amount (EUR)", "Entity Fined", "Sector", "Violated Articles", "Violation Type", "Description", "DPA Link", "ET Link"]
if header[:len(required)] != required:
    raise SystemExit(json.dumps({"error": "unexpected header", "header": header}, ensure_ascii=False))
records = []
for row in rows[1:]:
    if not any(value is not None and text(value) for value in row):
        continue
    etid = text(row[index["ETid"]])
    if not etid.startswith("ETid-"):
        continue
    decision_date, precision = date_value(row[index["Date"]])
    country = text(row[index["Country"]])
    authority = text(row[index["DPA"]])
    records.append({
        "etid": etid,
        "sourceId": "gdpr-fine-summary",
        "country": country,
        "countryCode": COUNTRY_CODES.get(country.upper(), ""),
        "authority": authority,
        "authorityId": slug(authority),
        "decisionDate": decision_date,
        "datePrecision": precision,
        "fineCurrency": "EUR",
        "fineMinorUnits": amount_value(row[index["Fine Amount (EUR)"]]),
        "fineDisplay": text(row[index["Fine Amount (EUR)"]]) or None,
        "entity": text(row[index["Entity Fined"]]),
        "sector": text(row[index["Sector"]]),
        "violatedArticles": text(row[index["Violated Articles"]]),
        "violationType": text(row[index["Violation Type"]]),
        "description": clean_description(row[index["Description"]]),
        "dpaLink": text(row[index["DPA Link"]]) or None,
        "etLink": text(row[index["ET Link"]]),
    })
records.sort(key=lambda item: int(item["etid"].split("-", 1)[1]))
etids = [item["etid"] for item in records]
if len(records) != 3202 or len(set(etids)) != 3202 or etids != [f"ETid-{index}" for index in range(1, 3203)]:
    raise SystemExit(json.dumps({"error": "ETid coverage mismatch", "recordCount": len(records), "first": etids[:2], "last": etids[-2:]}, ensure_ascii=False))
print(json.dumps(records, ensure_ascii=False))
`

const result = spawnSync(process.env.PYTHON ?? 'python3', ['-c', python], { input: workbook, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
if (result.error) throw result.error
if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'public GDPR export failed')
const records = JSON.parse(result.stdout)
const dataset = {
  datasetId: 'gdpr-enforcementtracker-2026-07-21',
  sourceId: 'gdpr-fine-summary',
  sourceUrl: 'https://www.enforcementtracker.com/',
  sourceSnapshotDate: '2026-07-21',
  sourceCommit: FIXED_COMMIT,
  sourcePath: WORKBOOK_PATH,
  recordCount: records.length,
  license: {
    name: 'Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International',
    spdx: 'CC-BY-NC-SA-4.0',
    url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    attribution: 'enforcementtracker.com, provided by CMS',
  },
  attribution: 'Data reference: enforcementtracker.com, provided by CMS. Licensed under CC BY-NC-SA 4.0.',
  transformations: [
    'Normalized workbook columns into a public JSON reference index.',
    'Parsed EUR amounts into minor units where the source amount was numeric.',
    'Normalized dates while preserving year-only precision.',
    'Stripped HTML tags from descriptions for safe display.',
  ],
  note: 'Reference records are not the official legal evidence layer. Official case, event and penalty metrics remain separate and never add reference rows as new official cases.',
  records,
}
fs.mkdirSync(path.dirname(outputPath), { recursive: true })
fs.writeFileSync(outputPath, `${JSON.stringify(dataset, null, 2)}\n`)
console.log(JSON.stringify({ outputPath, datasetId: dataset.datasetId, recordCount: dataset.recordCount, sourceCommit: FIXED_COMMIT }, null, 2))
