import { OrderRow } from './parser';

const STATES = [
  'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa', 'gujarat',
  'haryana', 'himachal pradesh', 'jharkhand', 'karnataka', 'kerala', 'madhya pradesh',
  'maharashtra', 'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha', 'punjab',
  'rajasthan', 'sikkim', 'tamil nadu', 'telangana', 'tripura', 'uttar pradesh',
  'uttarakhand', 'west bengal', 'delhi', 'new delhi', 'puducherry', 'chandigarh'
];

async function resolveIndianPin(pin: string): Promise<{ city?: string; state?: string }> {
  try {
    const apiBase = atob('aHR0cHM6Ly9hcGkucG9zdGFscGluY29kZS5pbi9waW5jb2RlLw==');
    const res = await fetch(`${apiBase}${pin}`);
    const data = await res.json();
    const po = data?.[0]?.PostOffice?.[0];
    if (po) return { city: po.District || po.Block || po.Name, state: po.State };
  } catch {}
  return {};
}

function stripEmojis(s: string): string {
  return s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
}

function parseSingleOrder(block: string): OrderRow | null {
  const clean = stripEmojis(block)
    .replace(/^\d+[\.\)]\s*/, '')
    .replace(/^(?:hi|hello|hey|pls|please|bro|sir|madam|send|urgent|new order|order details)[^\n]*\n+/i, '')
    .trim();

  if (!clean || clean.length < 5) return null;

  const row: OrderRow = {};
  const lines = clean.split(/\n+/).map(l => l.trim()).filter(Boolean);

  // Case 1: Key-Value Labeled Lines (Name: ..., Mob: ..., Address: ...)
  if (lines.length >= 2 && lines.filter(l => /^(order|name|customer|consignee|mob|phone|tel|whatsapp|address|addr|landmark|near|pin|pincode|zip|postal|city|state|item|product|sku|cod|price|amount|total|payment)\s*[:\-]/i.test(l)).length >= 2) {
    const addrParts: string[] = [];
    for (const line of lines) {
      const m = line.match(/^([a-zA-Z\s#]+?)\s*[:\-]\s*(.+)$/);
      if (m) {
        const k = m[1].toLowerCase().trim();
        const v = m[2].trim();
        if (/order/.test(k)) row.orderId = v.replace(/^#/, '');
        else if (/name|customer|consignee/.test(k)) row.customerName = v;
        else if (/mob|phone|tel|contact|whatsapp/.test(k)) {
          const d = v.replace(/\D/g, '');
          row.phone = d.length >= 10 && /^[6-9]\d{9}$/.test(d.slice(-10)) ? d.slice(-10) : v;
        }
        else if (/landmark|near/.test(k)) row.landmark = v;
        else if (/address|addr|street|house/.test(k)) addrParts.push(v);
        else if (/pin|zip|postal/.test(k)) {
          const p = v.match(/\b(?:[1-9]\d{5}|\d{5}(?:-\d{4})?|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]\d[A-Z]\s?\d[A-Z]\d)\b/i);
          if (p) row.pincode = p[0];
        }
        else if (/city|town|district/.test(k)) row.city = v;
        else if (/state|region/.test(k)) row.state = v;
        else if (/item|product|sku|goods/.test(k)) row.productName = v;
        else if (/price|amount|cod|total|payment/.test(k)) {
          if (/prepaid/i.test(v)) row.paymentMode = 'Prepaid';
          else if (/cod/i.test(v)) row.paymentMode = 'COD';
          const num = v.replace(/,/g, '').match(/\d+(\.\d+)?/);
          if (num) row.price = num[0];
        }
      } else {
        const currencyMatch = line.match(/(?:cod|prepaid|rs\.?|₹|\$|inr|price|amt|total)[\s:.-]*(\d+(?:\.\d+)?)/i);
        if (currencyMatch) {
          if (/prepaid/i.test(line)) row.paymentMode = 'Prepaid';
          else if (/cod/i.test(line)) row.paymentMode = 'COD';
          row.price = currencyMatch[1];
        } else {
          addrParts.push(line);
        }
      }
    }
    if (addrParts.length) row.address = addrParts.join(', ');
    return Object.keys(row).length >= 2 ? row : null;
  }

  // Case 2: Tab-separated spreadsheet row OR messy multi-line / comma-separated DM
  const parts = clean.includes('\t')
    ? clean.split('\t').map(s => s.trim())
    : clean.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);

  const addrChunks: string[] = [];

  for (const part of parts) {
    if (!part) continue;
    const digits = part.replace(/\D/g, '');

    // 1. Phone Number (Indian 10-digit or international 7-15 digit, excluding 6-digit PINs)
    if (!row.phone && digits.length >= 7 && digits.length <= 15 && digits.length !== 6 && !/^(\d)\1+$/.test(digits)) {
      if (digits.length >= 10 && /^[6-9]\d{9}$/.test(digits.slice(-10))) {
        row.phone = digits.slice(-10);
      } else {
        row.phone = part.trim();
      }
      continue;
    }

    // 2. Payment & Amount (e.g. "COD 1499", "Prepaid 850", "Rs. 999/-")
    const payMatch = part.match(/(?:\b(cod|prepaid)\b|(?:rs\.?|₹|\$|inr|price|amt|total))[\s:.-]*(\d+(?:\.\d+)?)?/i);
    if (payMatch && (payMatch[1] || payMatch[2])) {
      if (payMatch[1]) row.paymentMode = payMatch[1].toUpperCase() === 'PREPAID' ? 'Prepaid' : 'COD';
      if (payMatch[2]) row.price = payMatch[2];
      const rem = part.replace(payMatch[0], '').replace(/\/-/, '').trim();
      if (rem && !row.productName && /[a-zA-Z]{3,}/.test(rem)) row.productName = rem;
      continue;
    }

    // 3. Postal / ZIP / 6-digit PIN
    const pinMatch = part.match(/\b(?:[1-9]\d{5}|\d{5}(?:-\d{4})?|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]\d[A-Z]\s?\d[A-Z]\d)\b/i);
    if (pinMatch && !row.pincode) {
      row.pincode = pinMatch[0];
      const textWithoutPin = part.replace(pinMatch[0], '').replace(/[-–]/g, '').trim();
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

    // 4. Bare 2-to-5 digit price (only after name & address already started)
    if (!row.price && /^\d{2,5}(\.\d{1,2})?$/.test(part) && row.customerName) {
      row.price = part;
      continue;
    }

    // 5. State name
    const matchedState = STATES.find(st => part.toLowerCase() === st);
    if (matchedState && !row.state) {
      row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
      continue;
    }

    // 6. SKU code
    if (/^sku[-_\s]?[a-z0-9]+$/i.test(part) && !row.sku) {
      row.sku = part;
      continue;
    }

    // 7. Product / Item line (e.g. "2x Cotton Kurta Set" or "Cotton Kurti (2 pcs)")
    if (!row.productName && (/^\d+\s*x\s+/i.test(part) || /\b(pcs|pieces|set|kurta|kurti|shirt|saree|dress|box|pack|qty)\b/i.test(part))) {
      row.productName = part;
      continue;
    }

    // 8. Landmark ("Near ...", "Opp ...")
    if (!row.landmark && /^(?:near|opp|opposite|behind|beside|next to)\b/i.test(part)) {
      row.landmark = part;
      continue;
    }

    // 9. Customer Name (first clean alphabetic phrase without street numbers)
    if (!row.customerName && !/\d/.test(part) && part.length >= 2 && part.length <= 45) {
      row.customerName = part;
      continue;
    }

    // 10. Remaining chunks -> Address / City
    addrChunks.push(part);
  }

  if (addrChunks.length > 0 && !row.address) {
    if (addrChunks.length >= 2 && !row.city && !/\d/.test(addrChunks[addrChunks.length - 1]) && addrChunks[addrChunks.length - 1].length < 22) {
      row.city = addrChunks.pop()!;
    }
    row.address = addrChunks.join(', ');
  }

  return Object.keys(row).length >= 2 ? row : null;
}

export async function parseAnyClipboardData(rawText: string): Promise<{ headers: string[]; rows: OrderRow[] }> {
  const text = String(rawText || '').trim();
  if (!text) return { headers: [], rows: [] };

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
    if (parsed) {
      if (parsed.pincode && /^\d{6}$/.test(parsed.pincode) && (!parsed.city || !parsed.state)) {
        const geo = await resolveIndianPin(parsed.pincode);
        if (!parsed.city && geo.city) parsed.city = geo.city;
        if (!parsed.state && geo.state) parsed.state = geo.state;
      }
      rows.push(parsed);
    }
  }

  const headerSet = new Set<string>();
  rows.forEach(r => Object.keys(r).forEach(k => headerSet.add(k)));
  return { headers: Array.from(headerSet), rows };
}
