import { OrderRow } from './parser';

const STATES = [
  'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa', 'gujarat',
  'haryana', 'himachal pradesh', 'jharkhand', 'karnataka', 'kerala', 'madhya pradesh',
  'maharashtra', 'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha', 'punjab',
  'rajasthan', 'sikkim', 'tamil nadu', 'telangana', 'tripura', 'uttar pradesh',
  'uttarakhand', 'west bengal', 'delhi', 'new delhi', 'puducherry', 'chandigarh'
];

function parseSingleOrder(block: string): OrderRow | null {
  const clean = block.replace(/^\d+[\.\)]\s*/, '').trim();
  if (!clean || clean.length < 6) return null;

  const row: OrderRow = {};
  const lines = clean.split(/\n+/).map(l => l.trim()).filter(Boolean);

  // 1. Key-Value structured lines (e.g., "Name: Riya", "Pin: 641402", "COD 1499")
  if (lines.length >= 3 && lines.some(l => /^(name|mob|phone|address|addr|pin|pincode|item|product|cod|price|amount|city|state)\s*[:\-]/i.test(l))) {
    const addrParts: string[] = [];
    for (const line of lines) {
      const m = line.match(/^([a-zA-Z\s#]+?)\s*[:\-]\s*(.+)$/);
      if (m) {
        const k = m[1].toLowerCase().trim();
        const v = m[2].trim();
        if (/order/.test(k)) row.orderId = v.replace(/^#/, '');
        else if (/name|customer|consignee/.test(k)) row.customerName = v;
        else if (/mob|phone|tel|contact|whatsapp/.test(k)) row.phone = v.replace(/\D/g, '').slice(-10);
        else if (/landmark|near/.test(k)) row.landmark = v;
        else if (/address|addr|street|house/.test(k)) addrParts.push(v);
        else if (/pin|zip|postal/.test(k)) { const p = v.match(/\b\d{6}\b/); if (p) row.pincode = p[0]; }
        else if (/city|town|district/.test(k)) row.city = v;
        else if (/state|region/.test(k)) row.state = v;
        else if (/item|product|sku|goods/.test(k)) row.productName = v;
        else if (/price|amount|cod|total/.test(k)) {
          if (/prepaid/i.test(v)) row.paymentMode = 'Prepaid';
          else if (/cod/i.test(v)) row.paymentMode = 'COD';
          const num = v.replace(/,/g, '').match(/\d+(\.\d+)?/);
          if (num) row.price = num[0];
        }
      } else {
        const payMatch = line.match(/\b(cod|prepaid)\b[\s:₹$rs.]*(\d+(?:\.\d+)?)?/i);
        if (payMatch) {
          row.paymentMode = payMatch[1].toUpperCase() === 'PREPAID' ? 'Prepaid' : 'COD';
          if (payMatch[2]) row.price = payMatch[2];
        } else {
          addrParts.push(line);
        }
      }
    }
    if (addrParts.length) row.address = addrParts.join(', ');
    return Object.keys(row).length >= 2 ? row : null;
  }

  // 2. Comma or Tab separated single-line order
  const parts = clean.includes('\t')
    ? clean.split('\t').map(s => s.trim())
    : clean.split(',').map(s => s.trim()).filter(Boolean);

  const unused: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    // Phone (10 digits, optional +91)
    const digits = part.replace(/\D/g, '');
    if (!row.phone && digits.length >= 10 && digits.length <= 12 && /^[6-9]\d{9}$/.test(digits.slice(-10))) {
      row.phone = digits.slice(-10);
      continue;
    }
    // Payment + Price (must have COD/Prepaid/Rs/₹/$ — NEVER bare 6-digit pincode)
    const payMatch = part.match(/\b(cod|prepaid)\b[\s:₹$rs.]*(\d+(?:\.\d+)?)?/i);
    if (payMatch) {
      row.paymentMode = payMatch[1].toUpperCase() === 'PREPAID' ? 'Prepaid' : 'COD';
      if (payMatch[2] && payMatch[2].length !== 6) row.price = payMatch[2];
      const rem = part.replace(payMatch[0], '').trim();
      const pinInRem = rem.match(/\b\d{6}\b/);
      if (pinInRem && !row.pincode) row.pincode = pinInRem[0];
      const stateInRem = STATES.find(st => rem.toLowerCase().includes(st));
      if (stateInRem && !row.state) row.state = stateInRem.replace(/\b\w/g, c => c.toUpperCase());
      continue;
    }
    // 6-digit Pincode (standalone or with state/city)
    const pinMatch = part.match(/\b\d{6}\b/);
    if (pinMatch && !row.pincode) {
      row.pincode = pinMatch[0];
      const textWithoutPin = part.replace(pinMatch[0], '').trim();
      const matchedState = STATES.find(st => textWithoutPin.toLowerCase().includes(st));
      if (matchedState) {
        row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
        const cityLeft = textWithoutPin.replace(new RegExp(matchedState, 'i'), '').trim();
        if (cityLeft && !row.city) row.city = cityLeft;
      } else if (textWithoutPin && !row.city) {
        row.city = textWithoutPin;
      }
      continue;
    }
    // State name
    const matchedState = STATES.find(st => part.toLowerCase() === st);
    if (matchedState && !row.state) {
      row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
      continue;
    }
    // SKU
    if (/^sku[-_\s]?[a-z0-9]+$/i.test(part) && !row.sku) {
      row.sku = part;
      continue;
    }
    unused.push(part);
  }

  if (unused.length > 0 && !row.customerName) row.customerName = unused.shift()!;
  if (unused.length > 0 && !row.address) {
    // If last token looks like a city (no numbers, short) and city is empty
    if (unused.length >= 2 && !row.city && !/\d/.test(unused[unused.length - 1]) && unused[unused.length - 1].length < 22) {
      row.city = unused.pop()!;
    }
    row.address = unused.join(', ');
  }

  return Object.keys(row).length >= 2 ? row : null;
}

export async function parseAnyClipboardData(rawText: string): Promise<{ headers: string[]; rows: OrderRow[] }> {
  const text = String(rawText || '').trim();
  if (!text) return { headers: [], rows: [] };

  // Split bulk orders separated by blank lines OR numbered prefixes ("1. ", "2. ")
  const blocks = text.includes('\n\n')
    ? text.split(/\n\s*\n+/)
    : /^\s*1[\.\)]\s+/m.test(text)
      ? text.split(/\n(?=\s*\d+[\.\)]\s+)/)
      : text.includes('\t')
        ? text.split(/\n+/)
        : [text];

  const rows: OrderRow[] = [];
  for (const b of blocks) {
    const parsed = parseSingleOrder(b);
    if (parsed) rows.push(parsed);
  }

  const headerSet = new Set<string>();
  rows.forEach(r => Object.keys(r).forEach(k => headerSet.add(k)));
  return { headers: Array.from(headerSet), rows };
}
