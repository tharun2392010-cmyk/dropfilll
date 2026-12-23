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
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await res.json();
    const po = data?.[0]?.PostOffice?.[0];
    if (po) return { city: po.District || po.Block || po.Name, state: po.State };
  } catch {}
  return {};
}

function parseSingleOrder(block: string): OrderRow | null {
  const clean = block.replace(/^\d+[\.\)]\s*/, '').replace(/^(?:hi|hello|hey|pls|please|bro|sir|madam|send|urgent|order)[^\n]*\n+/i, '').trim();
  if (!clean || clean.length < 6) return null;

  const row: OrderRow = {};
  const lines = clean.split(/\n+/).map(l => l.trim()).filter(Boolean);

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
        else if (/pin|zip|postal/.test(k)) { const p = v.match(/\b[1-9]\d{5}\b/); if (p) row.pincode = p[0]; }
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

  const parts = clean.includes('\t')
    ? clean.split('\t').map(s => s.trim())
    : clean.split(',').map(s => s.trim()).filter(Boolean);

  const unused: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    const digits = part.replace(/\D/g, '');
    if (!row.phone && digits.length >= 7 && digits.length <= 15 && !/^(\d)\1+$/.test(digits)) {
      row.phone = part.trim();
      continue;
    }
    // Explicit currency or payment keyword (e.g. "₹1499", "Rs 850", "COD 1200", "Prepaid")
    const payMatch = part.match(/(?:\b(cod|prepaid)\b|(?:rs\.?|₹|\$|price|amt|total))[\s:.-]*(\d+(?:\.\d+)?)?/i);
    if (payMatch && (payMatch[1] || payMatch[2])) {
      if (payMatch[1]) row.paymentMode = payMatch[1].toUpperCase() === 'PREPAID' ? 'Prepaid' : 'COD';
      if (payMatch[2]) row.price = payMatch[2];
      const rem = part.replace(payMatch[0], '').trim();
      const pinInRem = rem.match(/\b[1-9]\d{5}\b/);
      if (pinInRem && !row.pincode) row.pincode = pinInRem[0];
      continue;
    }
    // Bare 6-digit Indian Pincode (never treated as price)
    const pinMatch = part.match(/\b(?:[1-9]\d{5}|\d{5}(?:-\d{4})?|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]\d[A-Z]\s?\d[A-Z]\d)\b/i);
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
    // Bare 2-to-5 digit number (e.g., "1499" without "COD" or "Rs" prefix) -> Price
    if (!row.price && /^\d{2,5}(\.\d{1,2})?$/.test(part)) {
      row.price = part;
      continue;
    }
    const matchedState = STATES.find(st => part.toLowerCase() === st);
    if (matchedState && !row.state) {
      row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
      continue;
    }
    if (/^sku[-_\s]?[a-z0-9]+$/i.test(part) && !row.sku) {
      row.sku = part;
      continue;
    }
    unused.push(part);
  }

  if (unused.length > 0 && !row.customerName) row.customerName = unused.shift()!;
  if (unused.length > 0 && !row.address) {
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
      if (parsed.pincode && (!parsed.city || !parsed.state)) {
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
