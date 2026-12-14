export function importLedger(csv, knownIds = []) {
  const rows = [];
  const errors = [];
  const lines = csv.split("\n").slice(1);
  lines.forEach((text, i) => {
    const [id, date, amount, note] = text.split(",");
    if (knownIds.includes(id) || rows.some((row) => row.id === id)) {
      errors.push({ line: i + 1, reason: "duplicate" });
      return;
    }
    const [day, month, year] = date.split("/");
    rows.push({ id, date: `${year}-${month}-${day}`, paise: parseFloat(amount) * 100, note });
  });
  return { rows, errors, totalPaise: rows.reduce((sum, row) => sum + row.paise, 0) };
}
