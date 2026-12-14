function* records(text) {
  let fields = [];
  let field = "";
  let quoted = false;
  let line = 1;
  let start = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "\n") line++;
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (c === '"' && field === "") quoted = true;
    else if (c === ",") {
      fields.push(field);
      field = "";
    } else if (c === "\n") {
      yield { line: start, fields: [...fields, field] };
      fields = [];
      field = "";
      start = line;
    } else if (c !== "\r") field += c;
  }
  if (field || fields.length) yield { line: start, fields: [...fields, field] };
}

function toPaise(text = "") {
  const negative = /^\((.*)\)$/.exec(text.trim());
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec((negative ? negative[1] : text).replace(/[₹,\s]/g, ""));
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return negative ? -paise : paise;
}

function toDate(text = "") {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}

export function importLedger(csv, knownIds = []) {
  const seen = new Set(knownIds);
  const rows = [];
  const errors = [];
  let totalPaise = 0;
  let header = true;
  for (const { line, fields } of records(csv.replace(/^﻿/, ""))) {
    if (header || (fields.length === 1 && !fields[0].trim())) {
      header = false;
      continue;
    }
    const [id, date, amount, note = ""] = fields;
    const iso = toDate(date);
    const paise = toPaise(amount);
    const reason = !id.trim() ? "id" : seen.has(id) ? "duplicate" : !iso ? "date" : paise === null ? "amount" : null;
    if (reason) {
      errors.push({ line, reason });
      continue;
    }
    seen.add(id);
    rows.push({ id, date: iso, paise, note });
    totalPaise += paise;
  }
  return { rows, errors, totalPaise };
}
