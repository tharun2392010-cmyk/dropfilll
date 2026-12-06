export interface OrderRow {
  [key: string]: string;
}

export function parseClipboardData(text: string): { headers: string[]; rows: OrderRow[] } {
  if (!text || !text.trim()) {
    return { headers: [], rows: [] };
  }

  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';

  const headers = parseLine(firstLine, delimiter).map(h => h.trim().replace(/[:\s]+/g, '').toLowerCase());
  const rows: OrderRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i], delimiter);
    const row: OrderRow = {};
    let hasData = false;
    headers.forEach((header, index) => {
      const val = (values[index] || '').trim();
      row[header || `col_${index}`] = val;
      if (val) hasData = true;
    });
    if (hasData) {
      rows.push(row);
    }
  }

  return { headers, rows };
}

function parseLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result.map(s => s.replace(/^"|"$/g, ''));
}
