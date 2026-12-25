import { OrderRow, parseClipboardData } from './parser';
import { autoDetectMapping } from './mapper';

const REGIONS = [
  'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa', 'gujarat',
  'haryana', 'himachal pradesh', 'jharkhand', 'karnataka', 'kerala', 'madhya pradesh',
  'maharashtra', 'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha', 'punjab',
  'rajasthan', 'sikkim', 'tamil nadu', 'telangana', 'tripura', 'uttar pradesh',
  'uttarakhand', 'west bengal', 'delhi', 'new delhi', 'puducherry', 'chandigarh',
  'alabama', 'alaska', 'arizona', 'arkansas', 'california', 'colorado', 'connecticut',
  'delaware', 'florida', 'georgia', 'hawaii', 'idaho', 'illinois', 'indiana', 'iowa',
  'kansas', 'kentucky', 'louisiana', 'maine', 'maryland', 'massachusetts', 'michigan',
  'minnesota', 'mississippi', 'missouri', 'montana', 'nebraska', 'nevada', 'new hampshire',
  'new jersey', 'new mexico', 'new york', 'north carolina', 'north dakota', 'ohio',
  'oklahoma', 'oregon', 'pennsylvania', 'rhode island', 'south carolina', 'south dakota',
  'tennessee', 'texas', 'utah', 'vermont', 'virginia', 'washington', 'west virginia',
  'wisconsin', 'wyoming',
  'ontario', 'quebec', 'british columbia', 'alberta', 'new south wales', 'victoria',
  'queensland', 'western australia', 'england', 'scotland', 'wales', 'northern ireland',
  'uae', 'united arab emirates', 'dubai', 'abu dhabi', 'sharjah', 'singapore', 'qatar', 'oman', 'kuwait'
];

const GLOBAL_HUBS: Record<string, string> = {
  dubai: 'UAE', 'abu dhabi': 'UAE', sharjah: 'UAE', singapore: 'Singapore',
  doha: 'Qatar', muscat: 'Oman', 'kuwait city': 'Kuwait', london: 'United Kingdom',
  toronto: 'Ontario', sydney: 'New South Wales', melbourne: 'Victoria'
};



const US_ZIP3_STATE: Array<[number, number, string]> = [
  [5, 5, "New York"], [6, 9, "Puerto Rico"], [10, 27, "Massachusetts"], [28, 29, "Rhode Island"],
  [30, 38, "New Hampshire"], [39, 49, "Maine"], [50, 59, "Vermont"], [60, 69, "Connecticut"],
  [70, 89, "New Jersey"], [100, 149, "New York"], [150, 196, "Pennsylvania"], [197, 199, "Delaware"],
  [200, 200, "District of Columbia"], [201, 201, "Virginia"], [202, 205, "District of Columbia"],
  [206, 219, "Maryland"], [220, 246, "Virginia"], [247, 268, "West Virginia"], [270, 289, "North Carolina"],
  [290, 299, "South Carolina"], [300, 319, "Georgia"], [320, 349, "Florida"], [350, 369, "Alabama"],
  [370, 385, "Tennessee"], [386, 397, "Mississippi"], [398, 399, "Georgia"], [400, 427, "Kentucky"],
  [430, 459, "Ohio"], [460, 479, "Indiana"], [480, 499, "Michigan"], [500, 528, "Iowa"],
  [530, 549, "Wisconsin"], [550, 567, "Minnesota"], [570, 577, "South Dakota"], [580, 588, "North Dakota"],
  [590, 599, "Montana"], [600, 629, "Illinois"], [630, 658, "Missouri"], [660, 679, "Kansas"],
  [680, 693, "Nebraska"], [700, 714, "Louisiana"], [716, 729, "Arkansas"], [730, 749, "Oklahoma"],
  [750, 799, "Texas"], [800, 816, "Colorado"], [820, 831, "Wyoming"], [832, 838, "Idaho"],
  [840, 847, "Utah"], [850, 865, "Arizona"], [870, 884, "New Mexico"], [885, 885, "Texas"],
  [889, 898, "Nevada"], [900, 961, "California"], [967, 968, "Hawaii"], [970, 979, "Oregon"],
  [980, 994, "Washington"], [995, 999, "Alaska"]
];

function inferUSStateFromZip(zip: string): string {
  const m = zip.trim().match(/^(\d{5})(?:-\d{4})?$/);
  if (!m) return "";
  const prefix = parseInt(m[1].slice(0, 3), 10);
  for (const [min, max, st] of US_ZIP3_STATE) {
    if (prefix >= min && prefix <= max) return st;
  }
  return "";
}

const IN_PIN_PREFIX: Record<string, string> = {
  "11": "Delhi", "12": "Haryana", "13": "Haryana", "14": "Punjab", "15": "Punjab", "16": "Chandigarh",
  "17": "Himachal Pradesh", "18": "Jammu and Kashmir", "19": "Jammu and Kashmir",
  "20": "Uttar Pradesh", "21": "Uttar Pradesh", "22": "Uttar Pradesh", "23": "Uttar Pradesh",
  "24": "Uttar Pradesh", "25": "Uttar Pradesh", "26": "Uttar Pradesh", "27": "Uttar Pradesh", "28": "Uttar Pradesh",
  "30": "Rajasthan", "31": "Rajasthan", "32": "Rajasthan", "33": "Rajasthan", "34": "Rajasthan",
  "36": "Gujarat", "37": "Gujarat", "38": "Gujarat", "39": "Gujarat",
  "40": "Maharashtra", "41": "Maharashtra", "42": "Maharashtra", "43": "Maharashtra", "44": "Maharashtra",
  "45": "Madhya Pradesh", "46": "Madhya Pradesh", "47": "Madhya Pradesh", "48": "Madhya Pradesh",
  "49": "Chhattisgarh", "50": "Telangana", "51": "Andhra Pradesh", "52": "Andhra Pradesh", "53": "Andhra Pradesh",
  "56": "Karnataka", "57": "Karnataka", "58": "Karnataka", "59": "Karnataka",
  "60": "Tamil Nadu", "61": "Tamil Nadu", "62": "Tamil Nadu", "63": "Tamil Nadu", "64": "Tamil Nadu",
  "67": "Kerala", "68": "Kerala", "69": "Kerala",
  "70": "West Bengal", "71": "West Bengal", "72": "West Bengal", "73": "West Bengal", "74": "West Bengal",
  "75": "Odisha", "76": "Odisha", "77": "Odisha", "78": "Assam", "79": "North East",
  "80": "Bihar", "81": "Bihar", "82": "Bihar", "83": "Jharkhand", "84": "Bihar", "85": "Bihar"
};


const MAJOR_IN_CITIES = [
  "coimbatore","sulur","pollachi","mettupalayam","tiruppur","avinashi","palladam","erode","gobichettipalayam","salem","namakkal","karur",
  "chennai","tambaram","avadi","kanchipuram","chengalpattu","vellore","hosur","krishnagiri","dharmapuri","tiruvannamalai","villupuram",
  "madurai","dindigul","theni","virudhunagar","sivakasi","ramanathapuram","thoothukudi","tuticorin","tirunelveli","nagercoil","kanyakumari",
  "trichy","tiruchirappalli","thanjavur","kumbakonam","pudukkottai","perambalur","ariyalur","cuddalore","chidambaram","neyveli",
  "bengaluru","bangalore","mysuru","mysore","mangaluru","mangalore","hubli","dharwad","belagavi","belgaum","udupi","shivamogga","tumakuru","davangere","ballari",
  "kochi","cochin","ernakulam","thiruvananthapuram","trivandrum","kozhikode","calicut","thrissur","kollam","palakkad","alappuzha","kannur","kottayam","malappuram",
  "hyderabad","secunderabad","warangal","nizamabad","karimnagar","khammam","visakhapatnam","vizag","vijayawada","guntur","nellore","kurnool","tirupati","rajahmundry","kakinada",
  "mumbai","navi mumbai","thane","kalyan","pune","pimpri","chinchwad","nagpur","nashik","aurangabad","solapur","kolhapur","sangli","satara","ahmednagar",
  "ahmedabad","surat","vadodara","baroda","rajkot","bhavnagar","jamnagar","junagadh","gandhinagar","anand","vapi","valsad",
  "new delhi","delhi","noida","greater noida","ghaziabad","faridabad","gurugram","gurgaon","lucknow","kanpur","varanasi","prayagraj","allahabad","agra","meerut","bareilly","aligarh","moradabad","gorakhpur",
  "jaipur","jodhpur","udaipur","kota","bikaner","ajmer","bhilwara","alwar",
  "kolkata","howrah","durgapur","asansol","siliguri","kharagpur",
  "bhubaneswar","cuttack","rourkela","brahmapur","sambalpur",
  "patna","gaya","bhagalpur","muzaffarpur","ranchi","jamshedpur","dhanbad","bokaro",
  "indore","bhopal","jabalpur","gwalior","ujjain","raipur","bilaspur","durg","bhilai",
  "chandigarh","ludhiana","amritsar","jalandhar","patiala","bathinda","mohali","ambala","panipat","karnal","rohtak","hisar",
  "dehradun","haridwar","roorkee","haldwani","shimla","jammu","srinagar","guwahati","silchar","dibrugarh","imphal","shillong","agartala","panaji","margao","puducherry","pondicherry"
];

function semanticSplitAddress(row: OrderRow): void {
  if (!row.address) return;
  // Extract known Indian city from address if city is still missing
  if (!row.city) {
    const lowerAddr = row.address.toLowerCase();
    for (const c of MAJOR_IN_CITIES) {
      const rx = new RegExp("\\b" + c.replace(/\s+/g, "\\s+") + "\\b", "i");
      if (rx.test(lowerAddr)) {
        row.city = c.replace(/\b\w/g, ch => ch.toUpperCase());
        row.address = row.address.replace(new RegExp("(?:,\\s*|\\b)" + c.replace(/\s+/g, "\\s+") + "\\b", "i"), "").replace(/,\s*,/g, ",").replace(/^[,\s]+|[,\s]+$/g, "").trim();
        break;
      }
    }
  }
  // Semantically split House/Flat/Building vs Locality/Area/Colony into address & address2
  if (!row.address2 && row.address.includes(",")) {
    const segs = row.address.split(",").map(s => s.trim()).filter(Boolean);
    if (segs.length >= 3) {
      row.address = segs.slice(0, 2).join(", ");
      row.address2 = segs.slice(2).join(", ");
    } else if (segs.length === 2 && segs[0].length >= 6 && segs[1].length >= 5) {
      row.address = segs[0];
      row.address2 = segs[1];
    }
  }
}

function enrichRowIntelligence(row: OrderRow, rawSource: string): OrderRow {
  // 1. Extract email if present anywhere in raw text
  if (!row.email) {
    const em = rawSource.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
    if (em) row.email = em[0].toLowerCase();
  }
  // 2. Extract quantity & weight from product/raw text
  if (!row.quantity) {
    const qm = rawSource.match(/(?:\bqty\s*[:\-]?\s*(\d+)|\b(\d+)\s*(?:pcs|pieces|sets|packs|boxes)\b|\b(\d+)\s*x\b)/i);
    const qVal = qm?.[1] || qm?.[2] || qm?.[3];
    if (qVal && Number(qVal) > 0 && Number(qVal) < 500) row.quantity = qVal;
  }
  if (!row.weight) {
    const wm = rawSource.match(/\b(\d+(?:\.\d+)?)\s*(?:kg|kgs)\b/i);
    if (wm) row.weight = wm[1];
  }
  // 3. Extract inline landmark out of address if landmark is empty
  if (row.address && !row.landmark) {
    const lm = row.address.match(/(?:,\s*|\b)((?:near|opp\.?|opposite|behind|beside|next to|landmark\s*[:\-]?)\s+[^,;\n]{3,45})/i);
    if (lm && lm[1]) {
      row.landmark = lm[1].replace(/^landmark\s*[:\-]?\s*/i, "").trim();
      row.address = row.address.replace(lm[0], "").replace(/,\s*,/g, ",").replace(/^[,\s]+|[,\s]+$/g, "").trim();
    }
  }
  // 4. Offline Global Postal -> State inference (US 5-digit/ZIP+4 & Indian 6-digit PIN)
  if (row.pincode && !row.state) {
    if (/^\d{5}(?:-\d{4})?$/.test(row.pincode)) {
      const usState = inferUSStateFromZip(row.pincode);
      if (usState) row.state = usState;
    } else if (/^[1-9]\d{5}$/.test(row.pincode)) {
      const inferred = IN_PIN_PREFIX[row.pincode.slice(0, 2)];
      if (inferred) row.state = inferred;
    }
  }
  // 4b. Split US Apt / Suite / Unit / Floor cleanly into address2
  if (row.address && !row.address2) {
    const aptMatch = row.address.match(/(?:,\s*|\s+)((?:apt|apartment|suite|ste|unit|fl|floor|bldg|building|rm|room)\.?\s*#?[a-z0-9-]+)\s*$/i);
    if (aptMatch && aptMatch[1]) {
      row.address2 = aptMatch[1].trim();
      row.address = row.address.slice(0, aptMatch.index).replace(/[,\s]+$/, "").trim();
    }
  }
  // 5. Clean trailing city/state duplicates from address
  if (row.address && row.city) {
    const cityRx = new RegExp(",\\s*" + row.city.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\const POSTAL_REGEX =") + "\\s*$", "i");
    row.address = row.address.replace(cityRx, "").trim();
  }
  semanticSplitAddress(row);
  // Strip any city/district or state name out of landmark so city never leaks into Landmark
  if (row.landmark) {
    for (const c of MAJOR_IN_CITIES) {
      const rx = new RegExp("(?:,\\s*|\\b)" + c.replace(/\s+/g, "\\s+") + "\\b", "gi");
      row.landmark = row.landmark.replace(rx, "");
    }
    for (const st of REGIONS) {
      const rx = new RegExp("(?:,\\s*|\\b)" + st.replace(/\s+/g, "\\s+") + "\\b", "gi");
      row.landmark = row.landmark.replace(rx, "");
    }
    row.landmark = row.landmark.replace(/[,\s]+$/g, "").replace(/^[,\s]+/g, "").trim();
    if (row.landmark.length < 3 || (row.city && row.landmark.toLowerCase() === row.city.toLowerCase())) {
      delete row.landmark;
    }
  }
  return row;
}

const POSTAL_REGEX = /\b(?:[1-9]\d{5}|\d{5}(?:-\d{4})?|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]\d[A-Z]\s?\d[A-Z]\d)\b/i;

const CHATTER_REGEX = /\b(?:call before delivery|call me|gpay|phonepe|paytm|upi|screenshot sent|paid screenshot|pack safely|gift item|gift wrap|fragile|urgent delivery|before \d+\s*(?:am|pm)|hey bro[^\n]*|hi bro[^\n]*|pls send[^\n]*|please send[^\n]*|send fast[^\n]*|order details|whatsapp order)\b/i;

const PRODUCT_REGEX = /(?:\b\d+\s*(?:pcs|pieces|x|set|sets|pack|packs|box|boxes|qty)\b|\b(?:kurti|kurta|saree|shirt|t-shirt|tshirt|dress|lehenga|dupatta|jeans|trouser|watch|shoe|shoes|bag|bags|size\s*(?:xs|s|m|l|xl|xxl|xxxl))\b)/i;

async function resolveGlobalPostal(code: string): Promise<{ city?: string; state?: string }> {
  const clean = code.trim();
  try {
    if (/^[1-9]\d{5}$/.test(clean)) {
      const apiBase = atob('aHR0cHM6Ly9hcGkucG9zdGFscGluY29kZS5pbi9waW5jb2RlLw==');
      const res = await fetch(`${apiBase}${clean}`);
      const data = await res.json();
      const po = data?.[0]?.PostOffice?.[0];
      if (po) return { city: po.District || po.Block || po.Name, state: po.State };
    }
    if (/^\d{5}(?:-\d{4})?$/.test(clean)) {
      const zip5 = clean.slice(0, 5);
      const base = atob('aHR0cHM6Ly9hcGkuemlwcG90YW0udXMvdXMv');
      const res = await fetch(`${base}${zip5}`);
      if (res.ok) {
        const data = await res.json();
        const pl = data?.places?.[0];
        if (pl) return { city: pl['place name'], state: pl['state'] };
      }
    }
    if (/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(clean)) {
      const outcode = clean.split(/\s+/)[0];
      const base = atob('aHR0cHM6Ly9hcGkuemlwcG90YW0udXMvZ2Iv');
      const res = await fetch(`${base}${outcode}`);
      if (res.ok) {
        const data = await res.json();
        const pl = data?.places?.[0];
        if (pl) return { city: pl['place name'], state: pl['state'] || 'United Kingdom' };
      }
    }
    if (/^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i.test(clean)) {
      const fsa = clean.replace(/\s+/g, '').slice(0, 3);
      const base = atob('aHR0cHM6Ly9hcGkuemlwcG90YW0udXMvY2Ev');
      const res = await fetch(`${base}${fsa}`);
      if (res.ok) {
        const data = await res.json();
        const pl = data?.places?.[0];
        if (pl) return { city: pl['place name'], state: pl['state'] };
      }
    }
  } catch {}
  return {};
}

function mergeQuotedNewlines(raw: string): string {
  let out = '';
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes && (ch === '\n' || ch === '\r')) {
      if (!out.endsWith(',') && !out.endsWith(', ')) out += ', ';
      else if (out.endsWith(',')) out += ' ';
    } else {
      out += ch;
    }
  }
  return out;
}

function canonicalizeInput(raw: string): string {
  return String(raw || '')
    // 0. Collapse multi-spaces (preserving \t tabs) & normalize Unicode punctuation
    .replace(/ {2,}/g, ' ')
    .replace(/[،，]/g, ',')
    .replace(/[；]/g, ';')
    .replace(/[—–]/g, '-')
    // 1. Strip emojis & dingbats
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/ {2,}/g, ' ')
    // 2. Strip WhatsApp timestamp + forwarder header completely so forwarder phone never hijacks buyer phone
    .replace(/\[\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?,?\s*[\d\/\-]+\]\s*[^:\n]+:\s*(?:forwarded(?:\s+message)?\s*)?/gi, '')
    .replace(/^\s*(?:forwarded(?:\s+message)?[:\-]?\s*)/gim, '')
    // 3. Strip markdown stars & bullets
    .replace(/[*_~`]+/g, '')
    .replace(/^[\s•●▪▸►\-]+(?=[A-Za-z0-9+(])/gm, '')
    // 4. Strip standalone header labels & negated/cancelled clauses
    .replace(/^(?:hi|hello|hey|pls|please|bro|sir|madam|urgent|new order|order details|whatsapp order|customer details|shipping details|delivery details|delivery address|shipping address|address|to)\s*[:\-]?\s*\n+/i, '')
    .replace(/^(?:(?:hi|hello|hey|pls|please|bro|sir|madam|urgent)\s+)+/i, '')
    .replace(/^send\s+(?:[^\n]{1,45}?)\s+to\s+(?=[A-Z])/i, '')
    .replace(/\(? *(?:don'?t|do not|never|avoid|skip)\s+(?:send|deliver|ship|use)\s+(?:to|at)?\s*[^\n,;|)]+[,;|]? *(?:(?:send|deliver|ship|use|instead)\s+(?:to|at)? *)?\)?/gi, '')
    // 5. Normalize Singapore S(238823), spaced PINs ("641 402" -> "641402"), AND 5+5 spaced Indian mobile ("94431 23456" -> "9443123456")
    .replace(/\bS\((\d{6})\)/gi, '$1')
    .replace(/#(\d+-\d+)/g, 'Unit $1')
    .replace(/(?<!\d)(\+?91[\s\-]?)?([6-9]\d{4})[\s\-]+(\d{5})\b(?!\d)/g, '$1$2$3')
    .replace(/(?<![\+\d])\b([1-9]\d{2})\s+(\d{3})\b(?!\d)/g, '$1$2')
    // 6. Normalize comma-grouped currency & dual slash phones
    .replace(/(\d),(\d{3})\b/g, '$1$2')
    .replace(/\/-/g, '')
    .replace(/(\b\d{10} *\/ *\d{10}\b) */g, '$1, ')
    .replace(/([a-zA-Z]) +([1-9]\d{5})\b/g, '$1, $2')
    // 7. Separate glued tokens
    .replace(/([a-zA-Z]{2,})(\d{7,})/g, '$1, $2')
    .replace(/(\d{5,})([a-zA-Z]{2,})/g, '$1, $2')
    .replace(/\b(cod|prepaid|paid|rs|inr|usd|eur|gbp|aed|sgd)(\d+)/gi, '$1 $2')
    .replace(/ {2,}/g, ' ')
    .trim();
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1') && /^[2-9]\d{2}[2-9]\d{6}$/.test(digits.slice(1))) {
    return digits.slice(1);
  }
  if (digits.length === 10 && !raw.trim().startsWith('+') && !digits.startsWith('65')) return digits;
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return digits.slice(1);
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  return raw.trim();
}

function isPhoneChunk(s: string): boolean {
  const trimmed = s.trim();
  if (/^\d{5}-\d{4}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 25 || digits.length === 6) return false;
  return /^[\+\d\s\-()\/]+$/.test(trimmed);
}

function extractPhonesFromChunk(chunk: string): { primary?: string; alt?: string } {
  const parts = chunk.split('/').map(p => p.trim()).filter(Boolean);
  const valid: string[] = [];
  for (const p of parts) {
    const d = p.replace(/\D/g, '');
    if (d.length >= 7 && d.length <= 15 && d.length !== 6) {
      valid.push(normalizePhone(p));
    }
  }
  if (!valid.length) {
    const matches = chunk.match(/(?:\+\d{1,3}[\s\-]?)?(?:\(?\d{2,4}\)?[\s\-]?\d{3,4}[\s\-]?\d{4,6}|\d{7,15})\b/g) || [];
    for (const m of matches) {
      const d = m.replace(/\D/g, '');
      if (d.length >= 7 && d.length <= 15 && d.length !== 6) valid.push(normalizePhone(m));
    }
  }
  return { primary: valid[0], alt: valid[1] };
}

function parseRunOnSentence(text: string): OrderRow | null {
  let rem = text.trim();
  const row: OrderRow = {};

  // 0. Strip chatter & parenthetical notes ("(2 pcs kurti...)", "call before delivery", "Landmark: ...")
  rem = rem
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(?:landmark|near|opp|opposite)\s*[:\-]?\s*(?:old bus stand|water tank|metro|temple|school|hospital|station|railway|market)\b/gi, ' ')
    .replace(/\b(?:call before delivery|gpay paid screenshot sent|urgent delivery before \d+\s*(?:am|pm)\s*(?:mam|sir)?|pls pack safely gift item)\b/gi, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();

  // 0b. Handle "send <product> to <Customer Name> <Phone> <Address>..."
  const sendToMatch = rem.match(/^send\s+(.*?)\s+to\s+(.+)$/i);
  if (sendToMatch) {
    const itemPart = sendToMatch[1].trim();
    if (itemPart && !CHATTER_REGEX.test(itemPart)) row.productName = itemPart;
    rem = sendToMatch[2].trim();
  } else {
    rem = rem.replace(/^(?:send to|deliver to|ship to|address is|order for|pls send to|please send to)\s+/i, '').trim();
  }

  // 1. Peel Payment + Currency + Amount together (including "Rs. 650 cod")
  const payMatch = rem.match(/(?:\b(cash on delivery|cod|prepaid|paid)\b\s*(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp|aed|sgd)?|(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp|aed|sgd))[\s:.-]*(\d+(?:\.\d+)?)?\s*(?:rupees|rs|inr|only)?\s*\b(cash on delivery|cod|prepaid|paid)?\b/i);
  if (payMatch && (payMatch[1] || payMatch[2] || payMatch[3])) {
    const modeWord = payMatch[1] || payMatch[3];
    if (modeWord) row.paymentMode = /cod|cash/i.test(modeWord) ? 'COD' : 'Prepaid';
    if (payMatch[2]) row.price = payMatch[2];
    rem = rem.replace(payMatch[0], ' ').trim();
  }

  // 2. Peel Phone (supports dual slash "9876543210 / 9123456789", +country, parentheses, 5+5, 3+3+4)
  const phoneMatch = rem.match(/(?:\b(?:phone|ph|mob|mobile|tel|contact|whatsapp|call)\s*[:\-]?\s*)?((?<!\d)(?:\+?\d{1,3}[\s\-])?(?:\(\d{3}\)[\s\-]?\d{3}[\s\-]\d{4}|(?:0)?[6-9]\d{4}[\s\-]?\d{5}|\d{2,4}[\s\-]\d{3,4}[\s\-]\d{4,6}|\d{10,12})(?:\s*\/\s*(?:\+?\d{1,3}[\s\-])?\d{8,12})?)(?!\d)/i);
  if (phoneMatch) {
    const ph = extractPhonesFromChunk(phoneMatch[1]);
    if (ph.primary) {
      row.phone = ph.primary;
      if (ph.alt) row.altPhone = ph.alt;
      rem = rem.replace(phoneMatch[0], ' ').trim();
    }
  }

  // 3. Peel Postal / ZIP
  const pinMatch = rem.match(POSTAL_REGEX);
  if (pinMatch) {
    row.pincode = pinMatch[0];
    rem = rem.replace(pinMatch[0], ' ').trim();
  }

  // 4. Peel State / Region
  for (const st of REGIONS) {
    const re = new RegExp(`\\b${st}\\b`, 'i');
    if (re.test(rem)) {
      row.state = st.replace(/\b\w/g, c => c.toUpperCase());
      rem = rem.replace(re, ' ').trim();
      break;
    }
  }

  // 5. Peel trailing product chatter if any remained after PIN/Price
  const prodTail = rem.match(PRODUCT_REGEX);
  if (prodTail && prodTail.index && prodTail.index > 6) {
    const tailStr = rem.slice(prodTail.index).trim();
    if (!row.productName) row.productName = tailStr;
    rem = rem.slice(0, prodTail.index).trim();
  }

  // 6. Clean stray punctuation & split Name vs Address at first house/building number
  rem = rem.replace(/^[•+\-.,:;\s]+|[•+\-.,:;\s]+$/g, '').replace(/ {2,}/g, ' ').trim();
  const splitIdx = rem.search(/(?:\b(?:no\.?|plot|flat|door|house|h\.no|blk)\b|\b\d+)/i);
  if (splitIdx > 1) {
    row.customerName = rem
      .slice(0, splitIdx)
      .replace(/\b(?:send|deliver|ship|use|instead)\s+(?:to|at)?\s*$/i, '')
      .replace(/^[•+\-.,:;\s]+|[•+\-.,:;\s]+$/g, '')
      .trim();
    row.address = rem
      .slice(splitIdx)
      .replace(/^(?:send|deliver|ship|use|instead)\s+(?:to|at)?\s+/i, '')
      .replace(/\s*(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp)\s*\d+(?:\.\d+)?$/i, '')
      .trim();
  } else if (rem) {
    row.address = rem;
  }

  return Object.keys(row).length >= 2 ? row : null;
}

function parseSingleOrder(block: string): OrderRow | null {
  const clean = canonicalizeInput(block).replace(/^\d+[\.\)]\s*/, '').trim();
  if (!clean || clean.length < 5) return null;

  const row: OrderRow = {};
  const lines = clean.split(/\n+/).map(l => l.trim()).filter(Boolean);

  // Case 1: Key-Value Labeled Lines
  const kvLines = lines.filter(l => /^(order|name|customer|consignee|recipient|mob|mobile|phone|phn|tel|whatsapp|address|addr|add|landmark|near|pin|pincode|zip|postal|postcode|city|dist|district|state|province|region|item|product|sku|cod|price|amt|amount|total|payment|note)\s*[:\-]/i.test(l));
  if (lines.length >= 2 && new Set(kvLines.map(l => l.split(/[:\-]/)[0].toLowerCase().trim())).size >= 2) {
    const addrParts: string[] = [];
    for (const line of lines) {
      const m = line.match(/^([a-zA-Z\s#]+?)\s*[:\-]\s*(.+)$/);
      if (m) {
        const k = m[1].toLowerCase().trim();
        const v = m[2].trim();
        if (/order/.test(k)) row.orderId = v.replace(/^#/, '');
        else if (/name|customer|consignee|recipient/.test(k)) row.customerName = v;
        else if (/mob|phone|phn|tel|contact|whatsapp/.test(k)) {
          const ph = extractPhonesFromChunk(v);
          if (ph.primary) row.phone = ph.primary;
          if (ph.alt) row.altPhone = ph.alt;
        }
        else if (/landmark|near/.test(k)) row.landmark = v;
        else if (/address|addr|add|street|house/.test(k)) addrParts.push(v);
        else if (/pin|zip|postal|postcode/.test(k)) {
          const p = v.match(POSTAL_REGEX);
          if (p) row.pincode = p[0];
        }
        else if (/city|town|dist/.test(k)) row.city = v;
        else if (/state|province|region/.test(k)) row.state = v;
        else if (/item|product|sku|goods/.test(k)) {
          if (!CHATTER_REGEX.test(v)) row.productName = v;
        }
        else if (/note/.test(k)) {
          // Ignore delivery notes like "call before delivery"
        }
        else if (/price|amt|amount|cod|prepaid|total|payment/.test(k)) {
          if (/prepaid|paid/i.test(k) || /prepaid|paid/i.test(v)) row.paymentMode = 'Prepaid';
          else if (/cod|cash/i.test(k) || /cod|cash/i.test(v)) row.paymentMode = 'COD';
          const num = v.match(/\d+(\.\d+)?/);
          if (num) row.price = num[0];
        }
      } else {
        const currencyMatch = line.match(/(?:cod|prepaid|paid|rs\.?|₹|\$|€|£|inr|usd|eur|gbp|price|amt|total)[\s:.-]*(\d+(?:\.\d+)?)/i);
        if (currencyMatch) {
          if (/prepaid|paid/i.test(line)) row.paymentMode = 'Prepaid';
          else if (/cod/i.test(line)) row.paymentMode = 'COD';
          row.price = currencyMatch[1];
        } else if (!CHATTER_REGEX.test(line)) {
          if (!row.customerName && !/\d/.test(line) && line.length >= 2 && line.length <= 45) row.customerName = line;
          else addrParts.push(line);
        }
      }
    }
    if (addrParts.length) {
      let fullAddr = addrParts.join(', ');
      const embeddedPin = fullAddr.match(POSTAL_REGEX);
      if (embeddedPin && !row.pincode) {
        row.pincode = embeddedPin[0];
        fullAddr = fullAddr.replace(embeddedPin[0], '').replace(/,\s*$/, '').trim();
      }
      row.address = fullAddr;
    }
    return Object.keys(row).length >= 2 ? row : null;
  }

  // Case 2: Unpunctuated Run-On Sentence
  const structDelims = (clean.match(/[\n|;]/g) || []).length + (clean.match(/\s+-\s+/g) || []).length;
  const commaCount = (clean.match(/,/g) || []).length;
  const hasDelims = clean.includes('\t') || structDelims >= 1 || commaCount >= 4;
  if (!hasDelims) {
    return parseRunOnSentence(clean);
  }

  // Case 3: Delimited / Multi-Line Text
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
          const isPhone = isPhoneChunk(sub);
          const isPin = !isPhone && POSTAL_REGEX.test(sub);
          const isLandmark = /^(?:near|opp|opposite|behind|beside|next to|landmark)\b/i.test(sub);
          const isPay = /^(?:cod|prepaid|paid|rs\.?|₹|\$|€|£|inr|usd|eur|gbp|aed|sgd|amt|price|total)\b/i.test(sub);
          const isState = REGIONS.includes(sub.toLowerCase()) || Boolean(GLOBAL_HUBS[sub.toLowerCase()]);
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

  for (let part of parts) {
    if (!part) continue;
    part = part.replace(/^\((.+)\)$/, '$1').trim();
    if (!part) continue;

    // Skip chatter / delivery instructions
    if (CHATTER_REGEX.test(part) && !/(?:paid|prepaid|cod|rs\.?|₹|\$|€|£)\s*\d+/i.test(part)) continue;

    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(part)) {
      if (!row.email) row.email = part.toLowerCase();
      continue;
    }
    const partNoPhoneLabel=part.replace(/^(?:mob|mobile|ph|phone|phn|tel|whatsapp|contact)\s*[:\-]\s*/i,"").trim();if (!POSTAL_REGEX.test(partNoPhoneLabel) && isPhoneChunk(partNoPhoneLabel)) {
      if (!row.phone) {
        const ph = extractPhonesFromChunk(partNoPhoneLabel);
        if (ph.primary) {
          row.phone = ph.primary;
          if (ph.alt) row.altPhone = ph.alt;
        }
      }
      continue;
    }

    const payMatch = part.match(/(?:\b(cod|prepaid|paid)\b\s*(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp|aed|sgd)?|(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp|aed|sgd|price|amt|total))[\s:.-]*(\d+(?:\.\d+)?)?\s*\b(cod|prepaid|paid)?\b/i);
    if (payMatch && (payMatch[1] || payMatch[2] || payMatch[3])) {
      const mw = payMatch[1] || payMatch[3];
      if (mw) row.paymentMode = /cod/i.test(mw) ? 'COD' : 'Prepaid';
      if (payMatch[2]) row.price = payMatch[2];
      const rem = part.replace(payMatch[0], '').trim();
      if (rem && !row.productName && !CHATTER_REGEX.test(rem) && /[a-zA-Z]{3,}/.test(rem)) row.productName = rem;
      continue;
    }

    const inlinePay = part.match(/(?:\b(cash on delivery|cod|prepaid|paid)\b\s*(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp)?|(?:rs\.?|₹|\$|€|£|inr|usd|eur|gbp))[\s:.-]*(\d+(?:\.\d+)?)?\s*\b(cash on delivery|cod|prepaid|paid)?\b/i);
    if (inlinePay && (inlinePay[1] || inlinePay[2] || inlinePay[3])) {
      const mw = inlinePay[1] || inlinePay[3];
      if (mw && !row.paymentMode) row.paymentMode = /cod|cash/i.test(mw) ? "COD" : "Prepaid";
      if (inlinePay[2] && !row.price) row.price = inlinePay[2];
      part = part.replace(inlinePay[0], " ").replace(/ {2,}/g, " ").trim();
    }
    const pinMatch = part.match(POSTAL_REGEX);
    if (pinMatch && !row.pincode) {
      row.pincode = pinMatch[0];
      const textWithoutPin = part.replace(pinMatch[0], '').replace(/\b(?:dist|district|pin|zip|postal)\b/gi, '').replace(/[-–]/g, '').trim();
      const usCodeMatch=textWithoutPin.match(/\b(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b/);if (usCodeMatch && !row.state) { row.state = usCodeMatch[1]; continue; }const matchedState = REGIONS.find(st => textWithoutPin.toLowerCase().includes(st));
      if (matchedState) {
        row.state = matchedState.replace(/\b\w/g, c => c.toUpperCase());
        const cityLeft = textWithoutPin.replace(new RegExp(matchedState, 'i'), '').trim();
        if (cityLeft && !row.city) row.city = cityLeft;
      } else if (textWithoutPin) {
        if (/\d|\b(?:blk|rd|road|st|street|ave|plot|flat|house|floor|unit)\b/i.test(textWithoutPin)) {
          addrChunks.push(textWithoutPin);
        } else if (!row.city) {
          row.city = textWithoutPin;
        }
      }
      continue;
    }

    if (!row.price && /^\d{2,6}(\.\d{1,2})?$/.test(part) && (row.customerName || addrChunks.length > 0 || row.pincode)) {
      row.price = part;
      continue;
    }

    const lowerPart = part.toLowerCase();
    if (GLOBAL_HUBS[lowerPart] && !row.city) {
      row.city = part;
      if (!row.state) row.state = GLOBAL_HUBS[lowerPart];
      continue;
    }
    const matchedState = REGIONS.find(st => lowerPart === st);
    if (matchedState) {
      if (!row.state) row.state = matchedState.toUpperCase() === "UAE" ? "UAE" : matchedState.replace(/\b\w/g, c => c.toUpperCase());
      continue;
    }

    if (/^sku[-_\s]?[a-z0-9]+$/i.test(part) && !row.sku) {
      row.sku = part;
      continue;
    }

    if (PRODUCT_REGEX.test(part)) {
      if (!row.productName) row.productName = part;
      continue;
    }

    if (/^(?:near|opp|opposite|behind|beside|next to|landmark)\b/i.test(part)) {
      if (!row.landmark) row.landmark = part;
      continue;
    }

    if (!row.customerName && !/\d/.test(part) && !/^(?:whatsapp|order|details|address|delivery|shipping|customer|buyer|recipient|consignee|to|from|cod|prepaid|paid)\s*[:\-]?$/i.test(part) && part.length >= 2 && part.length <= 50) {
      row.customerName = part;
      continue;
    }

    addrChunks.push(part);
  }

  if (addrChunks.length > 0 && !row.address) {
    if (addrChunks.length >= 2 && !row.city && /[a-zA-Z]{2,}/.test(addrChunks[addrChunks.length - 1]) && !/\d/.test(addrChunks[addrChunks.length - 1]) && addrChunks[addrChunks.length - 1].length < 26) {
      row.city = addrChunks.pop()!.replace(/\b(?:dist|district|tk|taluk)\b\.?/gi, '').trim();
    }
    const cleanAddrChunks = addrChunks.filter(ch => {
      if (!row.phone && isPhoneChunk(ch)) {
        const ph = extractPhonesFromChunk(ch);
        if (ph.primary) { row.phone = ph.primary; return false; }
      }
      return true;
    });
    row.address = cleanAddrChunks.join(', ').replace(/^(?:send|deliver|ship|use|instead)\s+(?:to|at)?\s+/i, '');
  }

  return Object.keys(row).length >= 2 ? enrichRowIntelligence(row, clean) : null;
}

export async function parseAnyClipboardData(rawText: string): Promise<{ headers: string[]; rows: OrderRow[] }> {
  const rawStr = String(rawText || "").trim();
  if (!rawStr) return { headers: [], rows: [] };

  // Detect structured multi-line CSV (header row + data rows with commas)
  const rawLines = rawStr.split(/\r?\n/).filter(l => l.trim());
  if (rawLines.length >= 2 && !rawStr.includes("\t") && rawLines[0].includes(",") && /^(?:order|name|customer|consignee|phone|mobile|address|city|state|pin|zip|email|product|item|price|amount)/i.test(rawLines[0].replace(/^"|"$/g, "").trim())) {
    const csv = parseClipboardData(rawStr);
    if (csv.rows.length > 0) {
      const colMap = autoDetectMapping(csv.headers);
      const mappedRows: OrderRow[] = [];
      for (const r of csv.rows) {
        const out: OrderRow = {};
        for (const [h, val] of Object.entries(r)) {
          if (!val) continue;
          const canonical = colMap[h] || h;
          out[canonical] = canonical === "phone" ? normalizePhone(val) : val;
        }
        if (out.pincode && (!out.city || !out.state) && !(globalThis as any).__XFILL_OFFLINE_FUZZ__) {
          const geo = await resolveGlobalPostal(out.pincode);
          if (!out.city && geo.city) out.city = geo.city;
          if (!out.state && geo.state) out.state = geo.state;
        }
        if (Object.keys(out).length >= 2) mappedRows.push(enrichRowIntelligence(out, Object.values(r).join(' ')));
      }
      if (mappedRows.length > 0) {
        const hSet = new Set<string>();
        mappedRows.forEach(r => Object.keys(r).forEach(k => hSet.add(k)));
        return { headers: Array.from(hSet), rows: mappedRows };
      }
    }
  }

  const text = mergeQuotedNewlines(rawStr).trim();

  const blocks = /\n\s*(?:[-=*_]{3,})\s*\n/.test(text)
    ? text.split(/\n\s*(?:[-=*_]{3,})\s*\n+/)
    : text.includes("\n\n")
      ? text.split(/\n\s*\n+/)
      : /^\s*1[\.\)]\s+/m.test(text)
        ? text.split(/\n(?=\s*\d+[\.\)]\s+)/)
        : (text.match(/^\s*(?:name|customer|consignee|buyer)\s*[:\-]/gim) || []).length >= 2
          ? text.split(/\n(?=\s*(?:name|customer|consignee|buyer)\s*[:\-])/i)
          : text.includes("\t")
            ? text.split(/\n+/)
            : [text];

  const rows: OrderRow[] = [];
  for (let bi = 0; bi < blocks.length; bi++) {
    const b = blocks[bi];
    if (bi === 0 && blocks.length > 1 && b.includes("\t") && /^(?:order|name|customer|consignee|phone|mobile|address|city|state|pin)/i.test(b.trim())) continue;
    const parsed = parseSingleOrder(b);
    if (parsed) {
      if (parsed.pincode && (!parsed.city || !parsed.state) && !(globalThis as any).__XFILL_OFFLINE_FUZZ__) {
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
