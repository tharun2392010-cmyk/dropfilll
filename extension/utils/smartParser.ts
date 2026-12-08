import { parseClipboardData, OrderRow } from './parser';

const pinCache: Record<string, { city: string; state: string }> = {};

async function resolveIndianPinLive(pin: string): Promise<{ city: string; state: string } | null> {
  const clean = (pin || "").replace(/\D/g, "");
  if (clean.length !== 6) return null;
  if (pinCache[clean]) return pinCache[clean];
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1400);
    const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`, { signal: controller.signal });
    clearTimeout(timer);
    const json = await res.json();
    const po = json?.[0]?.PostOffice?.[0];
    if (po?.District && po?.State) {
      const resolved = { city: po.District, state: po.State };
      pinCache[clean] = resolved;
      return resolved;
    }
  } catch {}
  return null;
}

const CITY_SHORTCUTS: Record<string, string> = {
  cbe: "Coimbatore", chn: "Chennai", mdu: "Madurai", try: "Tiruchirappalli", slm: "Salem",
  erd: "Erode", tup: "Tiruppur", vlr: "Vellore", tnj: "Thanjavur", tin: "Tirunelveli",
  blr: "Bengaluru", mys: "Mysuru", mng: "Mangaluru", hyd: "Hyderabad", sec: "Secunderabad",
  mum: "Mumbai", pun: "Pune", ngp: "Nagpur", ahm: "Ahmedabad", srt: "Surat",
  del: "New Delhi", ndls: "New Delhi", ggn: "Gurugram", noi: "Noida", jpr: "Jaipur",
  kol: "Kolkata", lko: "Lucknow", koc: "Kochi", tvm: "Thiruvananthapuram", clt: "Kozhikode"
};

function expandCityShortcut(rawCity: string): string {
  const clean = (rawCity || "").trim();
  const mapped = CITY_SHORTCUTS[clean.toLowerCase().replace(/[^a-z]/g, "")];
  return mapped || clean;
}

const PIN_PREFIX_TO_STATE: Record<string, string> = {
  '11': 'Delhi', '12': 'Haryana', '13': 'Haryana', '14': 'Punjab', '15': 'Punjab', '16': 'Chandigarh',
  '17': 'Himachal Pradesh', '18': 'Jammu and Kashmir', '19': 'Jammu and Kashmir',
  '20': 'Uttar Pradesh', '21': 'Uttar Pradesh', '22': 'Uttar Pradesh', '23': 'Uttar Pradesh',
  '24': 'Uttarakhand', '25': 'Uttar Pradesh', '26': 'Uttar Pradesh', '27': 'Uttar Pradesh', '28': 'Uttar Pradesh',
  '30': 'Rajasthan', '31': 'Rajasthan', '32': 'Rajasthan', '33': 'Rajasthan', '34': 'Rajasthan',
  '36': 'Gujarat', '37': 'Gujarat', '38': 'Gujarat', '39': 'Gujarat',
  '40': 'Maharashtra', '41': 'Maharashtra', '42': 'Maharashtra', '43': 'Maharashtra', '44': 'Maharashtra',
  '45': 'Madhya Pradesh', '46': 'Madhya Pradesh', '47': 'Madhya Pradesh', '48': 'Madhya Pradesh', '49': 'Chhattisgarh',
  '50': 'Telangana', '51': 'Andhra Pradesh', '52': 'Andhra Pradesh', '53': 'Andhra Pradesh',
  '56': 'Karnataka', '57': 'Karnataka', '58': 'Karnataka', '59': 'Karnataka',
  '60': 'Tamil Nadu', '61': 'Tamil Nadu', '62': 'Tamil Nadu', '63': 'Tamil Nadu', '64': 'Tamil Nadu',
  '67': 'Kerala', '68': 'Kerala', '69': 'Kerala',
  '70': 'West Bengal', '71': 'West Bengal', '72': 'West Bengal', '73': 'West Bengal', '74': 'West Bengal',
  '75': 'Odisha', '76': 'Odisha', '77': 'Odisha', '78': 'Assam', '79': 'Arunachal Pradesh',
  '80': 'Bihar', '81': 'Bihar', '82': 'Bihar', '83': 'Jharkhand', '84': 'Bihar', '85': 'Bihar',
};

function inferStateFromPin(pin: string): string {
  const clean = (pin || '').replace(/\D/g, '');
  return clean.length === 6 ? (PIN_PREFIX_TO_STATE[clean.slice(0, 2)] || '') : '';
}

function splitAddressParts(rawAddr: string): { line1: string; line2: string; landmark: string } {
  const parts = rawAddr.split(/,|\n/).map(s => s.trim()).filter(Boolean);
  let landmark = '';
  const addrParts: string[] = [];
  for (const part of parts) {
    if (/\b(?:near|nr\.?|opp\.?|opposite|behind|beside|landmark)\b/i.test(part) && !landmark) {
      landmark = part.replace(/^(?:landmark|lm)[:\s-]*/i, '').trim();
      continue;
    }
    addrParts.push(part);
  }
  if (addrParts.length <= 1) return { line1: addrParts.at(0) || rawAddr.trim(), line2: '', landmark };
  const mid = Math.ceil(addrParts.length / 2);
  return { line1: addrParts.slice(0, mid).join(', '), line2: addrParts.slice(mid).join(', '), landmark };
}

export async function parseAnyClipboardData(text: string): Promise<{ headers: string[]; rows: OrderRow[] }> {
  if (!text || !text.trim()) return { headers: [], rows: [] };
  const trimmed = text.trim();
  const lines = trimmed.split(/\r?\n/).filter(l => l.trim().length > 0);
  const headers = ['orderId', 'customerName', 'phone', 'altPhone', 'email', 'address', 'address2', 'landmark', 'city', 'state', 'pincode', 'sku', 'productName', 'quantity', 'price', 'codAmount', 'paymentMode', 'weight', 'notes'];

  if (lines.length === 1 && lines.at(0)?.includes('\t')) {
    const cols = lines.at(0)!.split('\t').map(c => c.trim());
    if (cols.length >= 3) {
      const pin = cols.find(c => /^[1-9]\d{5}$/.test(c)) || '';
      const phones = cols.map(c => c.replace(/\D/g, '')).filter(d => d.length >= 10 && d.length <= 12).map(d => d.slice(-10));
      const split = splitAddressParts(cols.at(2) || '');
      return {
        headers,
        rows: [{
          orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
          customerName: cols.at(0) || '', phone: phones.at(0) || '', altPhone: phones.at(1) || '',
          email: cols.find(c => /@[\w.-]+\.\w+/.test(c)) || '',
          address: split.line1, address2: split.line2, landmark: split.landmark,
          city: cols.at(4) || '', state: cols.at(5) || inferStateFromPin(pin), pincode: pin,
          sku: cols.at(6) || 'SKU-DEFAULT', productName: cols.at(6) || '', quantity: '1',
          price: '', codAmount: '', paymentMode: trimmed.toLowerCase().includes('prepaid') ? 'Prepaid' : 'COD',
          weight: '0.5', notes: ''
        }]
      };
    }
  }

  if (lines.length > 1 && (lines.at(0)?.includes('\t') || lines.at(0)?.includes(','))) {
    const parsed = parseClipboardData(trimmed);
    if (parsed.rows.length > 0 && parsed.headers.length > 1) {
      const rows: OrderRow[] = parsed.rows.map(row => {
        const lr: OrderRow = {};
        for (const [k, v] of Object.entries(row)) lr[k.toLowerCase().trim().replace(/[^a-z0-9]/g, '')] = v;
        const pin = row.pincode || lr.pincode || lr.pin || lr.zip || lr.postal || '';
        const rawAddr = row.address || lr.address || lr.address1 || lr.shippingaddress1 || '';
        const split = splitAddressParts(rawAddr);
        return {
          orderId: row.orderId || lr.orderid || lr.order || ('ORD-' + Math.floor(1000 + Math.random() * 9000)),
          customerName: row.customerName || lr.customername || lr.consignee || lr.buyer || lr.receiver || lr.name || '',
          phone: (row.phone || lr.phone || lr.mobile || lr.whatsapp || '').replace(/\D/g, '').slice(-10),
          altPhone: (lr.altphone || lr.alternatephone || '').replace(/\D/g, '').slice(-10),
          email: row.email || lr.email || '',
          address: split.line1 || rawAddr, address2: lr.address2 || lr.addressline2 || split.line2,
          landmark: lr.landmark || split.landmark,
          city: row.city || lr.city || lr.district || '',
          state: row.state || lr.state || inferStateFromPin(pin), pincode: pin,
          sku: row.sku || lr.sku || '', productName: row.productName || lr.productname || lr.product || '',
          quantity: row.quantity || lr.quantity || lr.qty || '1',
          price: row.price || lr.price || lr.amount || '', codAmount: row.codAmount || lr.codamount || row.price || '',
          paymentMode: row.paymentMode || lr.paymentmode || (text.toLowerCase().includes('prepaid') ? 'Prepaid' : 'COD'),
          weight: row.weight || lr.weight || '0.5', notes: row.notes || lr.notes || ''
        };
      });
      return { headers, rows };
    }
  }

  const rows = parseUnstructuredTextToRows(trimmed);
  for (const r of rows) {
    if (r.pincode && (!r.city || !r.state)) {
      const live = await resolveIndianPinLive(r.pincode);
      if (live) {
        if (!r.city) r.city = live.city;
        if (!r.state) r.state = live.state;
      }
    }
  }
  return { headers, rows };
}

function parseUnstructuredTextToRows(text: string): OrderRow[] {
  // Split multiple forwarded WhatsApp orders separated by blank lines, ---/=== dividers, or numbered headers (1. Name: / Order 1)
  const cleanedRaw = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/^[\s•▪▸►*\-✓✔➤➜]+/gm, "");
  const normalizedText = cleanedRaw
    .replace(/\r\n/g, "\n")
    .replace(/\n[-=*_]{3,}\n/g, "\n\n")
    .replace(/\n(?=(?:\d+[\).]|order\s*#?\d+|(?:customer\s*)?name\s*[:\-]))/gi, "\n\n");
  const blocks = normalizedText.split(/\n\s*\n/).filter(b => b.trim().length > 0);
  return (blocks.length > 0 ? blocks : [text]).map(block => {
    const phones = Array.from(block.matchAll(/(?:\+91[\s-]?|91[\s-]?|0)?([6-9]\d{4}[\s-]?\d{5})\b/g))
      .map(m => m.at(1)!.replace(/\D/g, '')).filter((v, i, a) => v.length === 10 && a.indexOf(v) === i);
    const pinMatch = block.match(/(?:pin(?:code)?|zip(?:code)?|postal)[:-\s]*([1-9]\d{5})\b/i) || block.match(/\b([1-9]\d{5})\b/);
    const pincode = pinMatch ? pinMatch.at(1)! : '';
    let state = inferStateFromPin(pincode);
    const stateMatch = block.match(/\b(Tamil\s*Nadu|Karnataka|Maharashtra|Delhi|Kerala|Telangana|Andhra\s*Pradesh|Gujarat|Rajasthan|Uttar\s*Pradesh|West\s*Bengal|Punjab|Haryana|Madhya\s*Pradesh|Bihar|Odisha|Assam)\b/i);
    if (stateMatch) state = stateMatch.at(1)!.replace(/\s+/g, ' ').trim();

    let city = '';
    const cityLabel = block.match(/(?:city|district|dist|town)[:-\s]+([A-Za-z\s]{2,30}?)(?:,|\n|\d|$)/i);
    if (cityLabel) city = cityLabel.at(1)!.trim();
    else if (pincode) {
      const beforePin = block.slice(0, block.indexOf(pincode)).replace(/[,-\s]+$/, '');
      const words = (beforePin.split(/,|\n/).pop() || '').trim().split(/\s+/).filter(w => /^[A-Za-z]{3,}$/.test(w) && w.toLowerCase() !== state.toLowerCase());
      if (words.length > 0) city = words.at(-1)!;
    }

    const nameMatch = block.match(/(?:to|customer|buyer|consignee|receiver|name)[:-\s]+([A-Za-z.\s]{2,45}?)(?:,|\n|\bmob|\bphone|\bph\b|\baddress|\bpin|\d|$)/i);
    let customerName = nameMatch ? nameMatch.at(1)!.trim() : '';
    if (!customerName) {
      const firstSegment = block.split(/,|\n/)[0]?.trim() || "";
      const cleanSeg = firstSegment.replace(/^(?:send\s*to|deliver\s*to|to|mr\.?|mrs\.?|ms\.?)[:\-\s]*/i, "").trim();
      if (/^[A-Za-z][A-Za-z.\s]{1,35}$/.test(cleanSeg) && !/\b(cod|prepaid|gpay|upi|order|pin|near|road|street|nagar|plot|no)\b/i.test(cleanSeg)) {
        customerName = cleanSeg;
      }
    }
    if (!customerName) {
      for (const line of block.split(/\r?\n/).map(l => l.trim())) {
        const s = line.replace(/^(?:send\s*to|deliver\s*to|to|mr\.?|mrs\.?|ms\.?)[:\-\s]*/i, '').replace(/\b(?:s\/o|w\/o|d\/o|c\/o)\b.*$/i, '').trim();
        if (/^[A-Za-z][A-Za-z.\s]{2,40}$/.test(s) && !/\b(cod|prepaid|gpay|upi|order|pin|near|road|street|nagar)\b/i.test(s)) {
          customerName = s; break;
        }
      }
    }

    const addrLabel = block.match(/(?:address|addr|shipping\s*address|delivery\s*address)[:-\s]+([\s\S]+?)(?=(?:\bpin|\bzip|\bmob|\bphone|\bemail|\bsku|\bprice|\bcod|\bprepaid|\bqty|$))/i);
    let rawAddr = addrLabel ? addrLabel.at(1)!.trim() : block.split(/\r?\n/).map(l => l.trim()).filter(l =>
      l && l.toLowerCase() !== customerName.toLowerCase() &&
      !/^(?:mob|phone|ph|tel|whatsapp|email|order|sku|qty|price|cod|prepaid|gpay|upi)[:-\s]/i.test(l) &&
      !/^(?:\+91|91|0)?[6-9]\d{9}$/.test(l.replace(/[\s-]/g, ''))
    ).join(', ');

    rawAddr = rawAddr.replace(/(?:\+91[\s-]?|91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}/g, '').replace(/\b[1-9]\d{5}\b/g, '').replace(/(?:pin(?:code)?|mob(?:ile)?|phone)[:-\s]*/gi, '').replace(/\s*,\s*,+/g, ',').replace(/^[,-\s]+|[,-\s]+$/g, '').trim();
    const split = splitAddressParts(rawAddr);
    const priceMatch = block.match(/(?:price|amount|cod|collectable|total|rs\.?|₹|inr|\$)\s*[:\-]?\s*([\d,]+(?:\.\d{1,2})?)(?:\/-)?/i);
    const price = priceMatch ? priceMatch.at(1)!.replace(/,/g, '') : '';
    const qtyMatch = block.match(/(\d+)\s*(?:pcs|pieces|qty|units|items|nos|x\b)/i) || block.match(/(?:qty|quantity)[:-\s]*(\d+)/i);

    return {
      orderId: (block.match(/(?:order\s*#?|inv(?:oice)?\s*#?|ref\s*#?)\s*[:-]?\s*([A-Za-z0-9-_]+)/i)?.at(1)) || ('ORD-' + Math.floor(1000 + Math.random() * 9000)),
      customerName: customerName || 'Valued Customer',
      firstName: (customerName || 'Valued Customer').split(/\s+/)[0] || '',
      lastName: (customerName || '').split(/\s+/).slice(1).join(' ') || '.',
      phone: phones.at(0) || '', altPhone: phones.at(1) || '',
      email: (block.match(/[\w.-]+@[\w.-]+\.\w+/)?.at(0)) || '',
      address: split.line1, address2: split.line2, landmark: split.landmark,
      city: expandCityShortcut(city), state, pincode,
      sku: (block.match(/(?:sku|item\s*code|article)[:-\s]*([A-Za-z0-9-_]+)/i)?.at(1)) || 'SKU-DEFAULT',
      productName: (block.match(/(?:product|item|goods)[:-\s]+([^\n,]+)/i)?.at(1) || '').trim(),
      quantity: qtyMatch ? qtyMatch.at(1)! : '1',
      price, codAmount: price,
      paymentMode: /\b(prepaid|online\s*paid|paid|gpay|google\s*pay|phonepe|paytm|upi)\b/i.test(block) ? 'Prepaid' : 'COD',
      weight: '0.5', notes: ''
    };
  });
}
