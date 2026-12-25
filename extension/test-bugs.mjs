import fs from 'fs';
import { execSync } from 'child_process';

// Bundle smartParser & mapper for real execution test
execSync('./node_modules/.bin/esbuild utils/smartParser.ts utils/mapper.ts --bundle --platform=node --outdir=/tmp/xfill_reg');
const { parseAnyClipboardData } = await import('/tmp/xfill_reg/smartParser.js');
const { autoDetectMapping } = await import('/tmp/xfill_reg/mapper.js');

const ct = fs.readFileSync('entrypoints/content.ts', 'utf8');
const app = fs.readFileSync('entrypoints/popup/App.tsx', 'utf8');
const wxt = fs.readFileSync('wxt.config.ts', 'utf8');

let failed = 0;
const assert = (cond, msg) => {
  if (cond) console.log('PASS:', msg);
  else { console.error('FAIL:', msg); failed++; }
};

// 1. Test Sample 01 (WhatsApp greeting + PIN auto-lookup)
const s1 = await parseAnyClipboardData('Hey bro pls send fast 🙏\nRiya Sharma\n+91 98401 23456\n42 Green Park Main, Near Metro Gate 2, 641402\n2x Cotton Kurta Set, COD 1499');
assert(s1.rows[0]?.customerName === 'Riya Sharma', `Sample 01 Name === "Riya Sharma" (got "${s1.rows[0]?.customerName}")`);
assert(s1.rows[0]?.phone === '9840123456', 'Sample 01 Phone === "9840123456"');
assert(s1.rows[0]?.pincode === '641402', 'Sample 01 Pincode === "641402"');
assert(s1.rows[0]?.paymentMode === 'COD' && s1.rows[0]?.price === '1499', 'Sample 01 COD 1499');

// 2. Test Sample 02 (TSV with empty landmark & no price)
const s2 = await parseAnyClipboardData('Arjun Mehta\t9123456789\t18 MG Road, Indiranagar\t\tBengaluru\tKarnataka\t560038\tSKU-402');
assert(s2.rows[0]?.customerName === 'Arjun Mehta', 'Sample 02 Name === "Arjun Mehta"');
assert(!s2.rows[0]?.landmark, 'Sample 02 Landmark stays empty (never Bengaluru)');
assert(!s2.rows[0]?.price, 'Sample 02 Price stays empty (never fake 100)');

// 3. Test Sample 03 (2-Order Batch)
const s3 = await parseAnyClipboardData('1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200');
assert(s3.rows.length === 2, `Sample 03 splits into 2 orders (got ${s3.rows.length})`);

// 4. Test content.ts & extension safeguards
assert(!ct.includes('if (!data.price) data.price = "100";'), 'No fake "100" price fallback in content.ts');
assert(!ct.includes('data.city || "Near Main Road"'), 'No city-in-landmark fallback in content.ts');
assert(ct.includes('const directLearned ='), 'Smart Learner prioritizes field name (el.name) in fillOrder');
assert(ct.includes('KeyX') && ct.includes('KeyF'), 'Alt+X and Alt+Shift+F shortcuts active in content.ts');
assert(wxt.includes("'sidePanel'") && app.includes('sp.open'), 'Native Chrome Side Panel wired in wxt.config.ts & App.tsx');

assert(ct.includes('XFILL_COPIED') && ct.includes('addEventListener("message"'), 'Cross-world postMessage copy bridge active for Alt+X shortcut');
assert(ct.includes('data-df-filled="1"') && app.includes("'UNDO_FILL'"), 'UNDO_FILL with data-df-filled fallback active');

if (failed > 0) {
  console.error(`\n${failed} TEST(S) FAILED!`);
  process.exit(1);
}
console.log('\nALL BASIC BUG REGRESSION TESTS PASSED (100%)!');
