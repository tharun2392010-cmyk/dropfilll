import { OrderRow } from './parser';

const REGIONS = [
  // India
  'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa', 'gujarat',
  'haryana', 'himachal pradesh', 'jharkhand', 'karnataka', 'kerala', 'madhya pradesh',
  'maharashtra', 'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha', 'punjab',
  'rajasthan', 'sikkim', 'tamil nadu', 'telangana', 'tripura', 'uttar pradesh',
  'uttarakhand', 'west bengal', 'delhi', 'new delhi', 'puducherry', 'chandigarh',
  // US States
  'alabama', 'alaska', 'arizona', 'arkansas', 'california', 'colorado', 'connecticut',
  'delaware', 'florida', 'georgia', 'hawaii', 'idaho', 'illinois', 'indiana', 'iowa',
  'kansas', 'kentucky', 'louisiana', 'maine', 'maryland', 'massachusetts', 'michigan',
  'minnesota', 'mississippi', 'missouri', 'montana', 'nebraska', 'nevada', 'new hampshire',
  'new jersey', 'new mexico', 'new york', 'north carolina', 'north dakota', 'ohio',
  'oklahoma', 'oregon', 'pennsylvania', 'rhode island', 'south carolina', 'south dakota',
  'tennessee', 'texas', 'utah', 'vermont', 'virginia', 'washington', 'west virginia',
  'wisconsin', 'wyoming',
  // UK / Canada / Australia
  'ontario', 'quebec', 'british columbia', 'alberta', 'new south wales', 'victoria',
  'queensland', 'western australia', 'england', 'scotland', 'wales', 'northern ireland'
];

const POSTAL_REGEX = /\b(?:[1-9]\d{5}|\d{5}(?:-\d{4})?|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]\d[A-Z]\s?\d[A-Z]\d)\b/i;

async function resolveGlobalPostal(code: string): Promise<{ city?: string; state?: string }> {
  const clean = code.trim();
  try {
    // 6-digit Indian PIN
    if (/^[1-9]\d{5}$/.test(clean)) {
      const apiBase = atob('aHR0cHM6Ly9hcGkucG9zdGFscGluY29kZS5pbi9waW5jb2RlLw==');
      const res = await fetch(`${apiBase}${clean}`);
      const data = await res.json();
      const po = data?.[0]?.PostOffice?.[0];
      if (po) return { city: po.District || po.Block || po.Name, state: po.State };
    }
    // 5-digit US ZIP
    if (/^\d{5}(?:-\d{4})?$/.test(clean)) {
      const zip5 = clean.slice(0, 5);
      const res = await fetch(`https://zippopotam.us{zip5}`);
      if (res.ok) {
        const data = await res.json();
        const pl = data?.places?.[0];
        if (pl) return { city: pl['place name'], state: pl['state'] };
      }
    }
    // UK Postcode
    if (/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(clean)) {
      const outcode = clean.split(/\s+/)[0];
      const res = await fetch(`https://zippopotam.us{outcode}`);
      if (res.ok) {
        const data = await res.json();
        const pl = data?.places?.[0];
        if (pl) return { city: pl['place name'], state: pl['state'] || 'United Kingdom' };
      }
    }
    // Canadian Postcode
    if (/^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i.test(clean)) {
      const fsa = clean.replace(/\s+/g, '').slice(0, 3);
      const res = await fetch(`https://zippopotam.us{fsa}`);
      if (res.ok) {
        const data = await res.json();
        const pl = data?.places?.[0];
        if (pl) return { city: pl['place name'], state: pl['state'] };
      }
    }
  } catch {}
  return {};
}

function stripEmojis(s: string): string {
  return s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return digits.slice(1);
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  return raw.trim();
}

function parseSingleLineWithoutDelimiters(text: string): OrderRow | null {
  let rem = text;
  const row: OrderRow = {};

  const payMatch = rem.match(/(?:\b(cod|prepaid|paid)\b|(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp|aed|sgd))[\s:.-]*(\d+(?:\.\d+)?)?/i);
  if (payMatch && (payMatch[1] || payMatch[2])) {
    if (payMatch[1]) row.paymentMode = /cod/i.test(payMatch[1]) ? 'COD' : 'Prepaid';
    if (payMatch[2]) row.price = payMatch[2];
    rem = rem.replace(payMatch[0], ' ').trim();
  }

  const phoneMatch = rem.match(/(?:(?:\+\d{1,3}[\s\-]?)?[6-9]\d{9}\b|(?:0)?[6-9]\d{9}\b|(?:\+\d{1,3}[\s\-]?)?\(?\d{3}\)?[\s\-]\d{3}[\s\-]\d{4}\b)/);
  if (phoneMatch) {
    const d = phoneMatch[0].replace(/\D/g, '');
    if (d.length >= 7 && d.length <= 15 && d.length !== 6) {
      row.phone = normalizePhone(phoneMatch[0]);
      rem = rem.replace(phoneMatch[0], ' ').trim();
    }
  }

  const pinMatch = rem.match(POSTAL_REGEX);
  if (pinMatch) {
    row.pincode = pinMatch[0];
    rem = rem.replace(pinMatch[0], ' ').trim();
  }

  for (const st of REGIONS) {
    const re = new RegExp(`\\b${st}\\b`, 'i');
    if (re.test(rem)) {
      row.state = st.replace(/\b\w/g, c => c.toUpperCase());
      rem = rem.replace(re, ' ').trim();
      break;
    }
  }

  rem = rem.replace(/\s+/g, ' ').trim();
  const numIdx = rem.search(/\b\d+/);
  if (numIdx > 1) {
    row.customerName = rem.slice(0, numIdx).trim();
    row.address = rem.slice(numIdx).trim();
  } else if (rem) {
    row.address = rem;
  }

  return Object.keys(row).length >= 2 ? row : null;
}

function parseSingleOrder(block: string): OrderRow | null {
  const clean = stripEmojis(block)
    .replace(/^\d+[\.\)]\s*/, '')
    .replace(/^(?:hi|hello|hey|pls|please|bro|sir|madam|send|urgent|new order|order details)[^\n]*\n+/i, '')
    .trim();

  if (!clean || clean.length < 5) return null;

  const row: OrderRow = {};
  const lines = clean.split(/\n+/).map(l => l.trim()).filter(Boolean);

  if (lines.length >= 2 && lines.filter(l => /^(order|name|customer|consignee|recipient|mob|phone|tel|whatsapp|address|addr|landmark|near|pin|pincode|zip|postal|postcode|city|state|province|region|item|product|sku|cod|price|amount|total|payment)\s*[:\-]/i.test(l)).length >= 2) {
    const addrParts: string[] = [];
    for (const line of lines) {
      const m = line.match(/^([a-zA-Z\s#]+?)\s*[:\-]\s*(.+)$/);
      if (m) {
        const k = m[1].toLowerCase().trim();
        const v = m[2].trim();
        if (/order/.test(k)) row.orderId = v.replace(/^#/, '');
        else if (/name|customer|consignee|recipient/.test(k)) row.customerName = v;
        else if (/mob|phone|tel|contact|whatsapp/.test(k)) row.phone = normalizePhone(v);
        else if (/landmark|near/.test(k)) row.landmark = v;
        else if (/address|addr|street|house/.test(k)) addrParts.push(v);
        else if (/pin|zip|postal|postcode/.test(k)) {
          const p = v.match(POSTAL_REGEX);
          if (p) row.pincode = p[0];
        }
        else if (/city|town|district/.test(k)) row.city = v;
        else if (/state|province|region/.test(k)) row.state = v;
        else if (/item|product|sku|goods/.test(k)) row.productName = v;
        else if (/price|amount|cod|total|payment/.test(k)) {
          if (/prepaid|paid/i.test(v)) row.paymentMode = 'Prepaid';
          else if (/cod/i.test(v)) row.paymentMode = 'COD';
          const num = v.replace(/,/g, '').match(/\d+(\.\d+)?/);
          if (num) row.price = num[0];
        }
      } else {
        const currencyMatch = line.match(/(?:cod|prepaid|paid|rs\.?|₹|\$|€|£|inr|usd|eur|gbp|price|amt|total)[\s:.-]*(\d+(?:\.\d+)?)/i);
        if (currencyMatch) {
          if (/prepaid|paid/i.test(line)) row.paymentMode = 'Prepaid';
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

  const hasDelims = clean.includes('\t') || /[\n,|;]/.test(clean) || /\s+-\s+/.test(clean);
  if (!hasDelims) {
    return parseSingleLineWithoutDelimiters(clean);
  }

  let parts: string[] = [];
  if (clean.includes('\t')) {
    parts = clean.split('\t').map(s => s.trim());
  } else if (/[\n|;]/.test(clean) || /\s+-\s+/.test(clean)) {
    parts = clean.split(/(?:[\n|;]+|\s+-\s+)/).map(s => s.trim()).filter(Boolean);
    const expanded: string[] = [];
    for (const p of parts) {
      if (p.includes(',')) {
        const subs = p.split(',').map(s => s.trim()).filter(Boolean);
        const streetKeep: string[] = [];
        for (const sub of subs) {
          const d = sub.replace(/\D/g, '');
          const isPin = POSTAL_REGEX.test(sub);
          const isPhone = d.length >= 7 && d.length <= 15 && d.length !== 6 && /^[\+\d\s\-()]+$/.test(sub);
          const isLandmark = /^(?:near|opp|opposite|behind|beside|next to)\b/i.test(sub);
          const isPay = /^(?:cod|prepaid|paid|rs\.?|₹|\$|€|£|inr|usd|eur|gbp|amt|price|total)\b/i.test(sub);
          const isState = REGIONS.includes(sub.toLowerCase());
          const isSku = /^sku[-_\s]?[a-z0-9]+$/i.test(sub);
          if (isPin || isPhone || isLandmark || isPay || isState || isSku) {
            if (streetKeep.length) { expanded.push(streetKeep.join(', ')); streetKeep.length = 0; }
            expanded.push(sub);
          } else {
            streetKeep.push(sub);
          }
        }
        if (streetKeep.length) expanded.push(streetKeep.join(', '));
      } else {
        expanded.push(p);
      }
    }
    parts = expanded;
  } else {
    parts = clean.split(',').map(s => s.trim()).filter(Boolean);
  }

  const addrChunks: string[] = [];

  for (const part of parts) {
    if (!part) continue;
    const digits = part.replace(/\D/g, '');

    if (!row.phone && digits.length >= 7 && digits.length <= 15 && digits.length !== 6 && /^[\+\d\s\-()]+$/.test(part)) {
      row.phone = normalizePhone(part);
      continue;
    }

    const payMatch = part.match(/(?:\b(cod|prepaid|paid)\b|(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp|price|amt|total))[\s:.-]*(\d+(?:\.\d+)?)?/i);
    if (payMatch && (payMatch[1] || payMatch[2])) {
      if (payMatch[1]) row.paymentMode = /cod/i.test(payMatch[1]) ? 'COD' : 'Prepaid';
      if (payMatch[2]) row.price = payMatch[2];
      const rem = part.replace(payMatch[0], '').replace(/\/-/, '').trim();
      if (rem && !row.productName && /[a-zA-Z]{3,}/.test(rem)) row.productName = rem;
      continue;
    }

    const pinMatch = part.match(POSTAL_REGEX);
    if (pinMatch && !row.pincode) {
      row.pincode = pinMatch[0];
      const textWithoutPin = part.replace(pinMatch[0], '').replace(/[-–]/g, '').trim();
      const matchedState = REGIONS.find(st => textWithoutPin.toLowerCase().includes(st));
      if (matchedState) {
        row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
        const cityLeft = textWithoutPin.replace(new RegExp(matchedState, 'i'), '').trim();
        if (cityLeft && !row.city) row.city = cityLeft;
      } else if (textWithoutPin && !row.city) {
        row.city = textWithoutPin;
      }
      continue;
    }

    if (!row.price && /^\d{2,5}(\.\d{1,2})?$/.test(part) && (row.customerName || addrChunks.length > 0)) {
      row.price = part;
      continue;
    }

    const matchedState = REGIONS.find(st => part.toLowerCase() === st);
    if (matchedState && !row.state) {
      row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
      continue;
    }

    if (/^sku[-_\s]?[a-z0-9]+$/i.test(part) && !row.sku) {
      row.sku = part;
      continue;
    }

    if (!row.productName && (/^\d+\s*x\s+/i.test(part) || /\b(pcs|pieces|set|kurta|kurti|shirt|saree|dress|box|pack|qty)\b/i.test(part))) {
      row.productName = part;
      continue;
    }

    if (!row.landmark && /^(?:near|opp|opposite|behind|beside|next to)\b/i.test(part)) {
      row.landmark = part;
      continue;
    }

    if (!row.customerName && !/\d/.test(part) && part.length >= 2 && part.length <= 45) {
      row.customerName = part;
      continue;
    }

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
      if (parsed.pincode && (!parsed.city || !parsed.state)) {
        const geo = await resolveGlobalPostal(parsed.pincode);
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
