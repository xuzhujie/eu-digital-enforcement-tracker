import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FIXED_COMMIT = 'ddd550408a472d40ebca4a74508924eac71d6b5a'
const WORKBOOK_PATH = 'outputs/20260721_update/GDPR Fine Summary.xlsx'
const sourceRoot = process.env.GDPR_PRIVATE_ROOT
  ? path.resolve(process.env.GDPR_PRIVATE_ROOT)
  : path.resolve(ROOT, '../GDPR-Fine-Summary')
const blobRef = `${FIXED_COMMIT}:${WORKBOOK_PATH}`

function git(args) {
  return execFileSync('git', ['-C', sourceRoot, ...args], { encoding: 'utf8' }).trim()
}

git(['cat-file', '-e', blobRef])
const blobSha = git(['rev-parse', blobRef])
const workbook = execFileSync('git', ['-C', sourceRoot, 'show', blobRef], { maxBuffer: 20 * 1024 * 1024 })

const python = String.raw`
import io
import json
import sys
from openpyxl import load_workbook

workbook = load_workbook(io.BytesIO(sys.stdin.buffer.read()), read_only=True, data_only=True)
if workbook.sheetnames != ["Sheet1"]:
    raise SystemExit(json.dumps({"error": "unexpected sheets", "sheets": workbook.sheetnames}))
rows = list(workbook.worksheets[0].iter_rows(values_only=True))
header = [str(value or "").strip() for value in rows[0]]
while header and not header[-1]:
    header.pop()
if header[:2] != ["ETid", "Country"]:
    raise SystemExit(json.dumps({"error": "unexpected header", "header": header}))
records = [list(row[:len(header)]) for row in rows[1:] if any(value is not None and str(value).strip() for value in row)]
etids = [str(row[0]).strip() for row in records if str(row[0] or "").strip().startswith("ETid-")]
numbers = sorted(int(value.split("-", 1)[1]) for value in etids)
if len(records) != 3202 or len(etids) != 3202 or len(set(etids)) != 3202 or numbers != list(range(1, 3203)):
    raise SystemExit(json.dumps({"error": "ETid coverage mismatch", "dataRows": len(records), "etidCount": len(etids), "uniqueEtids": len(set(etids)), "minEtid": min(numbers, default=None), "maxEtid": max(numbers, default=None)}))
index = {name: position for position, name in enumerate(header)}
target = next(row for row in records if row[index["ETid"]] == "ETid-128")
print(json.dumps({
    "sheet": workbook.sheetnames[0],
    "dataRows": len(records),
    "etidCount": len(etids),
    "uniqueEtids": len(set(etids)),
    "minEtid": numbers[0],
    "maxEtid": numbers[-1],
    "target": {
        "etid": target[index["ETid"]],
        "country": target[index["Country"]],
        "dpa": target[index["DPA"]],
        "date": str(target[index["Date"]]),
        "fineAmount": target[index["Fine Amount (EUR)"]],
        "entity": target[index["Entity Fined"]],
        "dpaLink": target[index["DPA Link"]],
        "etLink": target[index["ET Link"]],
    },
}, ensure_ascii=False, default=str))
`

const result = spawnSync(process.env.PYTHON ?? 'python3', ['-c', python], { input: workbook, encoding: 'utf8' })
if (result.error) throw result.error
if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'private workbook verification failed')

console.log(JSON.stringify({
  sourceRoot,
  commit: FIXED_COMMIT,
  inputPath: WORKBOOK_PATH,
  blobSha,
  ...JSON.parse(result.stdout),
  publicBuild: 'excluded',
}, null, 2))
