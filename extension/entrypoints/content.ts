import { parseAnyClipboardData } from "../utils/smartParser";
import { autoDetectMapping } from "../utils/mapper";

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    const SYNONYMS: Record<string, string[]> = {
      orderId: ['order id', 'orderid', 'order no', 'order number', 'awb', 'tracking', 'waybill', 'shipment id', 'dispatch', 'reference', 'ref', 'invoice', 'docket'],
      firstName: ['first name', 'firstname', 'given name', 'fname'],
      lastName: ['last name', 'lastname', 'surname', 'family name', 'lname'],
      customerName: ['customer name', 'consignee name', 'consignee', 'receiver name', 'receiver', 'recipient', 'buyer name', 'buyer', 'customer', 'client', 'full name', 'contact person', 'shipping name', 'billing name', 'drop name', 'name'],
      email: ['email', 'email id', 'e mail', 'mail'],
      phone: ['phone', 'phone no', 'mobile', 'mobile no', 'mob', 'tel', 'telephone', 'contact', 'contact no', 'whatsapp', 'cell', 'ph no'],
      altPhone: ['alt phone', 'alt mobile', 'alternate phone', 'alternate mobile', 'alternate no', 'secondary phone', 'secondary mobile', 'phone 2', 'mobile 2'],
      address: ['address line 1', 'address 1', 'address1', 'street address', 'shipping address', 'delivery address', 'drop address', 'billing address', 'house', 'flat', 'building', 'street', 'addr', 'address'],
      address2: ['address line 2', 'address 2', 'address2', 'locality', 'area', 'colony', 'sector', 'phase', 'apartment', 'apt', 'suite'],
      landmark: ['landmark', 'near', 'nearby', 'opposite', 'opp'],
      pincode: ['pincode', 'pin code', 'pin', 'zip', 'zipcode', 'zip code', 'postal', 'postal code', 'postcode'],
      city: ['city', 'town', 'district', 'municipality', 'taluk', 'village'],
      state: ['state', 'state ut', 'province', 'region', 'territory'],
      sku: ['sku', 'product sku', 'product code', 'item code', 'article', 'hsn', 'catalog'],
      productName: ['product name', 'item name', 'product', 'item', 'title', 'goods', 'description', 'contents'],
      quantity: ['quantity', 'qty', 'units', 'count', 'pcs', 'pieces', 'nos'],
      price: ['price', 'amount', 'invoice value', 'declared value', 'order value', 'total', 'cod amount', 'collectable'],
      paymentMode: ['payment mode', 'payment method', 'payment type', 'payment', 'mode', 'cod', 'prepaid'],
      weight: ['weight', 'wt', 'dead weight', 'kg'],
      length: ['length', 'len'],
      breadth: ['breadth', 'width', 'wid'],
      height: ['height', 'hgt'],
    };

    const STATE_CODES: Record<string, string[]> = {
      'alabama': ['al'], 'alaska': ['ak'], 'arizona': ['az'], 'arkansas': ['ar'], 'california': ['ca', 'calif'],
      'colorado': ['co'], 'connecticut': ['ct'], 'delaware': ['de'], 'district of columbia': ['dc', 'washington dc'],
      'florida': ['fl', 'fla'], 'georgia': ['ga'], 'hawaii': ['hi'], 'idaho': ['id'], 'illinois': ['il'],
      'indiana': ['in'], 'iowa': ['ia'], 'kansas': ['ks'], 'kentucky': ['ky'], 'louisiana': ['la'],
      'maine': ['me'], 'maryland': ['md'], 'massachusetts': ['ma', 'mass'], 'michigan': ['mi', 'mich'],
      'minnesota': ['mn', 'minn'], 'mississippi': ['ms'], 'missouri': ['mo'], 'montana': ['mt'],
      'nebraska': ['ne', 'neb'], 'nevada': ['nv'], 'new hampshire': ['nh'], 'new jersey': ['nj'],
      'new mexico': ['nm'], 'new york': ['ny'], 'north carolina': ['nc'], 'north dakota': ['nd'],
      'ohio': ['oh'], 'oklahoma': ['ok'], 'oregon': ['or'], 'pennsylvania': ['pa', 'penn'],
      'rhode island': ['ri'], 'south carolina': ['sc'], 'south dakota': ['sd'], 'tennessee': ['tn'],
      'texas': ['tx', 'tex'], 'utah': ['ut'], 'vermont': ['vt'], 'virginia': ['va'],
      'washington': ['wa', 'wash'], 'west virginia': ['wv'], 'wisconsin': ['wi', 'wis'], 'wyoming': ['wy'],
      'ontario': ['on'], 'quebec': ['qc'], 'british columbia': ['bc'], 'alberta': ['ab'],
      'tamil nadu': ['tn', 'tamilnadu', '33'], 'karnataka': ['ka', '29'], 'maharashtra': ['mh', '27'],
      'delhi': ['dl', 'new delhi', '07'], 'kerala': ['kl', '32'], 'telangana': ['ts', 'tg', '36'],
      'andhra pradesh': ['ap', '37'], 'gujarat': ['gj', '24'], 'rajasthan': ['rj', '08'],
      'uttar pradesh': ['up', '09'], 'west bengal': ['wb', '19'], 'punjab': ['pb', '03'], 'haryana': ['hr', '06'],
    };

    function isValidPhoneNumber(raw: string): boolean {
      const digits = String(raw || '').replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) return false;
      if (/^(\d)\1+$/.test(digits)) return false;
      if (digits.slice(-10) === '0000000000') return false;
      return true;
    }

    let fillGen = 0;
    let lastActiveOrder: Record<string, string> = {};
    let learnedMap: Record<string, string> = {};
    let learnedValues: Record<string, string> = {};
    const valKey = `df_vals_${window.location.hostname}`;
    let undoSnapshot: Array<{ el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement; prevVal: string; prevChecked?: boolean }> = [];
    const hostKey = `df_learned_${window.location.hostname}`;

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get([hostKey, valKey], (res) => {
        if (res[hostKey]) {
          delete res[hostKey]['landmark'];
          for (const k of Object.keys(res[hostKey])) {
            if (k.includes('landmark') && res[hostKey][k] === 'city') delete res[hostKey][k];
          }
          chrome.storage.local.set({ [hostKey]: res[hostKey] });
        }
        if (res[hostKey]) learnedMap = res[hostKey];
        if (res[valKey]) learnedValues = res[valKey];
      });
    }

    function flashFieldIndicator(el: HTMLElement) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const tag = document.createElement('div');
      tag.textContent = 'XF ✓';
      Object.assign(tag.style, {
        position: 'fixed',
        top: Math.max(2, rect.top - 10) + 'px',
        left: Math.max(2, rect.right - 36) + 'px',
        zIndex: '2147483647',
        background: '#000000',
        color: '#FFFFFF',
        border: '1px solid #FFFFFF',
        padding: '1px 5px',
        fontSize: '9px',
        fontWeight: '700',
        fontFamily: 'ui-monospace, monospace',
        letterSpacing: '0.08em',
        pointerEvents: 'none',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        opacity: '1',
        transform: 'translateY(0px)',
      });
      document.body.appendChild(tag);
      setTimeout(() => {
        tag.style.opacity = '0';
        tag.style.transform = 'translateY(-4px)';
        setTimeout(() => tag.remove(), 260);
      }, 1300);
    }

    function showToast(msg: string) {
      const existing = document.getElementById('df-toast');
      if (existing) existing.remove();
      const div = document.createElement('div');
      div.id = 'df-toast';
      div.textContent = msg;
      Object.assign(div.style, {
        position: 'fixed', bottom: '18px', right: '18px', zIndex: '2147483647',
        background: '#000000', color: '#fff', padding: '10px 16px', borderRadius: '0px',
        border: '1px solid #FFFFFF', letterSpacing: '0.08em', textTransform: 'uppercase',
        fontSize: '11px', fontWeight: '700', fontFamily: 'ui-monospace, monospace',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)', transition: 'opacity 0.2s ease',
      });
      document.body.appendChild(div);
      setTimeout(() => { div.style.opacity = '0'; setTimeout(() => div.remove(), 250); }, 2400);
    }

    const learnFromField = (target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) => {
      if (!target || !("value" in target) || target.dataset.dfFilled === "1" || isIgnoredElement(target)) return;
      const rawVal = String(target.value || "").trim();
      const typed = rawVal.toLowerCase();
      if (typed.length < 2) return;
      const sig = getFieldLabel(target);
      const fieldKey = (target.name || target.id || sig || "").trim();
      if (!fieldKey) return;

      let matchedOrderKey = "";
      for (const [ck, ov] of Object.entries(lastActiveOrder)) {
        if (ov && ov.toLowerCase() === typed) { matchedOrderKey = ck; break; }
      }
      if (matchedOrderKey) {
        if (sig) learnedMap[sig] = matchedOrderKey;
        learnedMap[fieldKey] = matchedOrderKey;
        chrome.storage?.local?.set({ [hostKey]: learnedMap });
        showToast(`XFILL // MAPPED "${fieldKey.slice(0, 18)}" -> ${matchedOrderKey}`);
        return;
      }

      const isOrderSpecific = Object.values(lastActiveOrder).some(v => v && v.toLowerCase() === typed); if (!isOrderSpecific && !/name|phone|mobile|address|addr|order|awb|track|email/i.test(fieldKey) && learnedValues[fieldKey] !== rawVal) {
        if (sig) learnedValues[sig] = rawVal;
        learnedValues[fieldKey] = rawVal;
        chrome.storage?.local?.set({ [valKey]: learnedValues });
        showToast(`XFILL // LEARNED "${rawVal.slice(0, 18)}" FOR THIS BOX`);
      }
    };

    let learnTimer: any = null;
    document.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (!target || target.dataset.dfFilled === "1") return;
      clearTimeout(learnTimer);
      learnTimer = setTimeout(() => learnFromField(target), 500);
    }, true);
    document.addEventListener("change", (e) => learnFromField(e.target as any), true);
    document.addEventListener("focusout", (e) => learnFromField(e.target as any), true);

    const norm = (s: string) => s.toLowerCase().replace(/[_:\-\/\\().*]+/g, ' ').replace(/\s+/g, ' ').trim();

    function isIgnoredElement(el: HTMLElement): boolean {
      if (el.closest('[data-xfill-ignore], nav, header, footer, [role="search"]')) return true;
      const type = (el.getAttribute('type') || '').toLowerCase();
      if (type === 'search') return true;
      const sig = norm(`${el.getAttribute('name') || ''} ${el.getAttribute('id') || ''} ${el.getAttribute('placeholder') || ''}`);
      if (/\b(search|filter|query|complaint|feedback|report problem)\b/.test(sig)) return true;

      let cur: HTMLElement | null = el.parentElement;
      for (let depth = 0; cur && depth < 3; depth++, cur = cur.parentElement) {
        const heading = cur.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > legend, :scope > .card-header, :scope > [class*="title"], :scope > [class*="header"]');
        if (heading?.textContent) {
          const ht = norm(heading.textContent);
          if (/\b(pickup|sender|origin|from address|warehouse|return address|seller details|shipper|feedback|complaint|report problem)\b/.test(ht) &&
              !/\b(buyer|receiver|consignee|customer|delivery|destination|drop|shipping to|to address)\b/.test(ht)) return true;
        }
      }
      return false;
    }

    function getFieldLabel(el: HTMLElement): string {
      const parts: string[] = [];
      for (const a of ['name', 'id', 'placeholder', 'aria-label', 'title', 'data-testid', 'autocomplete']) {
        const v = el.getAttribute(a);
        if (v) parts.push(v);
      }
      if (el.id) {
        try {
          const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
          if (l?.textContent) parts.push(l.textContent);
        } catch {}
      }
      const pLbl = el.closest('label');
      if (pLbl?.textContent) parts.push(pLbl.textContent);
      const prev = el.previousElementSibling;
      if (prev?.textContent && prev.textContent.length < 60) parts.push(prev.textContent);
      const wrap = el.closest('.form-group, .MuiFormControl-root, .ant-form-item, td, li, fieldset') || el.parentElement;
      if (wrap && wrap.querySelectorAll('input, textarea, select').length <= 2) {
        const near = wrap.querySelector('label, legend, th, .label, [class*="label"]');
        if (near && near !== el && (near.textContent || '').length < 50) parts.push(near.textContent || '');
      }
      if (parts.join(' ').trim().length < 4) { const vis = findVisualNearbyLabel(el); if (vis) parts.push(vis); }
      return norm(parts.join(' '));
    }

    function inferByAttributes(el: HTMLElement, label: string): string {
      const type = (el.getAttribute('type') || '').toLowerCase();
      const maxLen = (el as HTMLInputElement).maxLength;
      const inputMode = (el.getAttribute('inputmode') || '').toLowerCase();
      if (type === 'email') return 'email';
      if (type === 'tel') return 'phone';
      if ((maxLen === 5 || maxLen === 6 || maxLen === 10) && (inputMode === 'numeric' || type === 'number' || /zip|postal|pin/.test(label))) return 'pincode';
      if (maxLen === 10 && (inputMode === 'tel' || inputMode === 'numeric')) return 'phone';
      if (el instanceof HTMLTextAreaElement && !label) return 'address';
      return '';
    }

    function editDist1(a: string, b: string): boolean {
      if (Math.abs(a.length - b.length) > 1 || a.length < 5 || b.length < 5) return false;
      let diffs = 0, i = 0, j = 0;
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++diffs > 1) return false;
        if (a.length > b.length) i++;
        else if (b.length > a.length) j++;
        else { i++; j++; }
      }
      return diffs + (a.length - i) + (b.length - j) <= 1;
    }

    function findVisualNearbyLabel(el: HTMLElement): string {
      const rect = el.getBoundingClientRect?.();
      if (!rect || (!rect.width && !rect.height)) return "";
      let bestText = "";
      let bestDist = 240;
      const candidates = document.querySelectorAll("label, span, div, p, th, td, legend, strong, b");
      for (let i = 0; i < candidates.length && i < 400; i++) {
        const node = candidates[i] as HTMLElement;
        if (node === el || node.contains(el) || node.querySelector("input, textarea, select")) continue;
        const txt = (node.textContent || "").trim();
        if (txt.length < 2 || txt.length > 42) continue;
        const r = node.getBoundingClientRect?.();
        if (!r || (!r.width && !r.height)) continue;
        // Label must be above (within 75px) or to the left (within 220px) of the input
        const isAbove = r.bottom <= rect.top + 8 && (rect.top - r.bottom) <= 75 && Math.abs(r.left - rect.left) <= 120;
        const isLeft = r.right <= rect.left + 8 && (rect.left - r.right) <= 220 && Math.abs(r.top - rect.top) <= 28;
        if (isAbove || isLeft) {
          const dist = Math.hypot(rect.left - r.left, rect.top - r.top);
          if (dist < bestDist) { bestDist = dist; bestText = txt; }
        }
      }
      return bestText;
    }

    function scoreMatch(label: string, keywords: string[], keyName = ""): number {
      if (!label) return 0;
      if (keyName === "customerName" && /\b(company|store|shop|brand|product|item|street|area|city|bank|account|user)\b/.test(label)) return 0;
      if (keyName === "address" && /\b(line 2|address 2|address2|street 2|landmark|email|ip)\b/.test(label)) return 0;
      if (keyName === "address2" && /\b(line 1|address 1|address1)\b/.test(label)) return 0;
      if (keyName === "phone" && /\b(alt|alternate|secondary|phone 2|mobile 2|pin|zip)\b/.test(label)) return 0;
      if (keyName === "price" && /\b(qty|quantity|weight|length|breadth|height|pin|zip|phone|mobile)\b/.test(label)) return 0;
      if (keyName === "state" && /\b(pin|pincode|zip|zipcode|postal|postcode)\b/.test(label)) return 0;
      if (keyName === "pincode" && /\b(state|province|city|country)\b/.test(label)) return 0;

      let best = 0;
      const tokens = label.split(" ").filter(t => t.length >= 2);
      const compactLabel = label.replace(/\s+/g, "");
      for (const kw of keywords) {
        const compactKw = kw.replace(/\s+/g, "");
        if (label === kw || compactLabel === compactKw) return 100;
        const escapedKw = kw.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
        const kwRegex = new RegExp("\\b" + escapedKw + "\\b");
        if (kwRegex.test(label)) { best = Math.max(best, 78 + kw.length); continue; }
        if (kw.length >= 5 && label.includes(kw)) { best = Math.max(best, 70 + kw.length); continue; }
        const kwTokens = kw.split(" ").filter(t => t.length >= 3);
        if (kwTokens.length > 0 && kwTokens.every(kt => tokens.some(lt => lt === kt || editDist1(lt, kt)))) {
          best = Math.max(best, 68 + kw.length);
        }
      }
      return best;
    }

    function isCompatibleValue(el: HTMLElement, key: string, val: string): boolean {
      const type = (el.getAttribute("type") || "").toLowerCase();
      const digitsOnly = val.replace(/\D/g, "");
      if ((key === "customerName" || key === "firstName" || key === "lastName" || key === "city" || key === "state") && (type === "tel" || type === "number")) return false;
      if ((key === "phone" || key === "altPhone") && digitsOnly.length < 7) return false;
      if (key === "pincode" && val.length < 4) return false;
      return true;
    }

    function applyDomValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string) {
      if (el instanceof HTMLSelectElement) {
        const target = val.toLowerCase().trim();
        const reverseMatches = Object.entries(STATE_CODES).filter(([, codes]) => codes.includes(target)).map(([full]) => full);
        const aliases = Array.from(new Set([target, ...(STATE_CODES[target] || []), ...reverseMatches]));
        const opt = Array.from(el.options).find(o => aliases.some(a => o.value.toLowerCase() === a || o.text.toLowerCase() === a || (a.length >= 3 && o.text.toLowerCase().includes(a))));
        el.value = opt ? opt.value : val;
      } else {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        if (setter) setter.call(el, val);
        else el.value = val;
        if ((el as any)._valueTracker) (el as any)._valueTracker.setValue("");
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('blur', { bubbles: true }));
    }

    function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string, recordUndo = true) {
      if (recordUndo && !undoSnapshot.some(item => item.el === el)) {
        undoSnapshot.push({ el, prevVal: el.value, prevChecked: el instanceof HTMLInputElement ? el.checked : undefined });
      }
      let finalVal = val;
      if (el instanceof HTMLInputElement && !(el instanceof HTMLSelectElement)) {
        if (el.maxLength === 10 && /\d{10,}/.test(val.replace(/\D/g, ''))) finalVal = val.replace(/\D/g, '').slice(-10);
        if (el.maxLength === 6 && /\d{6}/.test(val.replace(/\D/g, ''))) finalVal = val.replace(/\D/g, '').slice(0, 6);
      }

      el.dispatchEvent(new Event('focus', { bubbles: true }));
      applyDomValue(el, finalVal);
      el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowDown' }));
      el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' }));

      if (el.getAttribute('role') === 'combobox' || el.getAttribute('aria-autocomplete') || el.closest('[class*="select"], [class*="Select"]')) {
        [120, 420].forEach((ms) => setTimeout(() => {
          const opts = Array.from(document.querySelectorAll('[role="option"], .MuiAutocomplete-option, .ant-select-item-option, [class*="option"], [class*="menu"] div')) as HTMLElement[];
          const match = opts.find(o => o.textContent && o.textContent.toLowerCase().includes(val.toLowerCase()) && o.textContent.length < 60);
          if (match) match.click();
        }, ms));
      }

      const prevOutline = el.style.outline, prevBg = el.style.backgroundColor;
      el.style.transition = 'outline 0.2s ease, background-color 0.3s ease';
      el.style.outline = '2px solid #000000';
      el.dataset.dfFilled = '1';
      flashFieldIndicator(el);
      el.style.backgroundColor = '#f4f4f5';
      setTimeout(() => { el.style.outline = prevOutline; el.style.backgroundColor = prevBg; }, 1400);
    }

    function undoLastFill(): number {
      let count = 0;
      const handled = new Set<HTMLElement>();

      if (undoSnapshot.length > 0) {
        for (const item of undoSnapshot) {
          if (!item.el || !document.contains(item.el)) continue;
          if (item.el instanceof HTMLInputElement && (item.el.type === "radio" || item.el.type === "checkbox")) {
            item.el.checked = Boolean(item.prevChecked);
            item.el.dispatchEvent(new Event("change", { bubbles: true }));
          } else {
            applyDomValue(item.el, item.prevVal);
          }
          delete item.el.dataset.dfFilled;
          item.el.style.outline = '';
          item.el.style.backgroundColor = '';
          handled.add(item.el);
          count++;
        }
        undoSnapshot = [];
      }

      document.querySelectorAll('[data-df-filled="1"]').forEach((node) => {
        const el = node as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        if (handled.has(el)) return;
        if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) {
          el.checked = false;
          el.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
          applyDomValue(el, "defaultValue" in el ? (el.defaultValue || "") : "");
        }
        delete el.dataset.dfFilled;
        el.style.outline = '';
        el.style.backgroundColor = '';
        count++;
      });

      if (count > 0) showToast(`XFILL // UNDID ${count} FIELDS`);
      return count;
    }

    function fillOrder(order: Record<string, any>, defaults?: Record<string, any>, customMap?: Record<string, string>): number {
      const remappedOrder: Record<string, any> = { ...(order || {}) };
      if (customMap && typeof customMap === "object") {
        for (const [rawKey, canonicalKey] of Object.entries(customMap)) {
          if (canonicalKey && remappedOrder[rawKey] !== undefined && remappedOrder[canonicalKey] === undefined) {
            remappedOrder[canonicalKey] = remappedOrder[rawKey];
          }
        }
      }
      const myGen = ++fillGen;
      const merged = { ...(defaults || {}), ...remappedOrder };
      const data: Record<string, string> = {};
      const sanitize = (v: any) => String(v ?? '').replace(/[<>\x00-\x1F\x7F]/g, '').trim().slice(0, 300);

      for (const [k, v] of Object.entries(merged)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        if (v === undefined || v === null || sanitize(v) === '') continue;
        if (SYNONYMS[k]) { data[k] = sanitize(v); continue; }
        let bestKey = '', bestScore = 0;
        for (const [ck, kws] of Object.entries(SYNONYMS)) {
          const s = scoreMatch(norm(k), kws, ck);
          if (s > bestScore) { bestScore = s; bestKey = ck; }
        }
        if (bestKey && bestScore >= 48 && !data[bestKey]) data[bestKey] = sanitize(v);
      }

      if (data.customerName && (!data.firstName || !data.lastName)) {
        const nameParts = data.customerName.trim().split(/\s+/);
        if (!data.firstName) data.firstName = nameParts[0] || '';
        if (!data.lastName) data.lastName = nameParts.slice(1).join(' ') || nameParts[0] || '';
      }

      let blockedPhone = '';
      if (data.phone && !isValidPhoneNumber(data.phone)) {
        blockedPhone = data.phone;
        delete data.phone;
      }
      if (data.altPhone && !isValidPhoneNumber(data.altPhone)) {
        delete data.altPhone;
      }

      lastActiveOrder = { ...data };

      const inputs: Array<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> = [];
      const walkInputs = (root: Document | ShadowRoot | Element) => {
        root.querySelectorAll("input, textarea, select").forEach((node) => {
          const el = node as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
          const t = (el.getAttribute("type") || "").toLowerCase();
          if (t === "hidden" || t === "submit" || t === "button" || t === "file" || t === "image" || t === "reset") return;
          const st = window.getComputedStyle(el);
          if (st.display === "none" || st.visibility === "hidden") return;
          if (isIgnoredElement(el)) return;
          inputs.push(el);
        });
        root.querySelectorAll("*").forEach((el) => {
          if ((el as HTMLElement).shadowRoot) walkInputs((el as HTMLElement).shadowRoot!);
        });
      };
      walkInputs(document);
      const labels = inputs.map(getFieldLabel);
      const hasFirstName = labels.some(l => scoreMatch(l, SYNONYMS.firstName) >= 72);
      const hasLastName = labels.some(l => scoreMatch(l, SYNONYMS.lastName) >= 72);
      const addr1Idx = inputs.findIndex((_, idx) => scoreMatch(labels[idx], SYNONYMS.address) >= 65);
      const hasAddr2 = labels.some(l => scoreMatch(l, SYNONYMS.address2) >= 72);
      const hasLandmark = labels.some(l => scoreMatch(l, SYNONYMS.landmark) >= 72);
      const hasCity = labels.some(l => scoreMatch(l, SYNONYMS.city) >= 65);
      const hasPin = labels.some(l => scoreMatch(l, SYNONYMS.pincode) >= 60);

      if (addr1Idx !== -1 && data.address && hasAddr2 && !data.address2) {
        const rawMax = (inputs[addr1Idx] as HTMLInputElement).maxLength;
        const limit = rawMax > 10 && rawMax < 120 ? rawMax : 55;
        if (data.address.length > limit) {
          const commaCut = data.address.lastIndexOf(",", limit);
          const spaceCut = data.address.lastIndexOf(" ", limit);
          const splitAt = commaCut > 12 ? commaCut : spaceCut > 12 ? spaceCut : limit;
          const overflow = data.address.slice(splitAt).replace(/^[,\s]+/, "").trim();
          data.address = data.address.slice(0, splitAt).replace(/[,\s]+$/, "").trim();
          if (overflow) data.address2 = overflow;
        }
      }

      if (!hasAddr2 && data.address2) data.address = [data.address, data.address2].filter(Boolean).join(", ");
      if (hasAddr2 && !data.address2 && data.landmark) data.address2 = data.landmark;
      if (!hasLandmark && data.landmark) data.address = [data.address, data.landmark].filter(Boolean).join(', ');
      if (!hasCity && !hasPin && (data.city || data.state || data.pincode)) {
        data.address = [data.address, data.city, data.state, data.pincode].filter(Boolean).join(', ');
      }

      let filled = 0;
      const usedKeys = new Set<string>();
      const usedInputs = new Set<number>();

      // Pass 1: Handle radio buttons & explicit directLearned values first
      inputs.forEach((el, i) => {
        if (el.disabled || ('readOnly' in el && el.readOnly)) return;
        if (el instanceof HTMLInputElement && el.type === 'radio') {
          const mode = (data.paymentMode || 'COD').toLowerCase();
          const rt = norm(`${el.value} ${el.name} ${labels[i]}`);
          if ((mode === 'cod' && (rt.includes('cod') || rt.includes('cash on delivery'))) || (mode === 'prepaid' && (rt.includes('prepaid') || rt.includes('online')))) {
            if (el.name) {
              document.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`).forEach((sib) => {
                const rSib = sib as HTMLInputElement;
                if (!undoSnapshot.some(item => item.el === rSib)) {
                  undoSnapshot.push({ el: rSib, prevVal: rSib.value, prevChecked: rSib.checked });
                }
              });
            } else {
              undoSnapshot.push({ el, prevVal: el.value, prevChecked: el.checked });
            }
            el.click();
            el.checked = true;
            el.dataset.dfFilled = '1';
            el.dispatchEvent(new Event('change', { bubbles: true }));
            filled++;
          }
          usedInputs.add(i);
          return;
        }
        const directLearned = (el.name && learnedValues[el.name]) || (el.id && learnedValues[el.id]) || (labels[i] && learnedValues[labels[i]]);
        if (directLearned && !el.value) {
          setNativeValue(el, directLearned);
          usedInputs.add(i);
          filled++;
        }
      });

      // Pass 2: Build global (Input x FieldKey) candidate matrix and solve by highest confidence first
      type Candidate = { idx: number; key: string; score: number };
      const candidates: Candidate[] = [];

      inputs.forEach((el, i) => {
        if (usedInputs.has(i) || el.disabled || ('readOnly' in el && el.readOnly)) return;
        const pinBoost = scoreMatch(labels[i], SYNONYMS.pincode, 'pincode') >= 60 ? 5 : 0;

        const learnedKey = (el.name && learnedMap[el.name]) || learnedMap[labels[i]] || '';
        if (learnedKey && data[learnedKey] && isCompatibleValue(el, learnedKey, data[learnedKey])) {
          candidates.push({ idx: i, key: learnedKey, score: 120 + pinBoost });
        }

        if (labels[i]) {
          for (const [ck, kws] of Object.entries(SYNONYMS)) {
            if (!data[ck]) continue;
            if (ck === 'customerName' && (hasFirstName || hasLastName)) continue;
            if (ck === 'landmark' && data.landmark && ((data.city && data.landmark.toLowerCase().includes(data.city.toLowerCase())) || (data.state && data.landmark.toLowerCase().includes(data.state.toLowerCase())))) continue;
            if (!isCompatibleValue(el, ck, data[ck])) continue;
            const s = scoreMatch(labels[i], kws, ck);
            if (s >= 65) candidates.push({ idx: i, key: ck, score: s + pinBoost });
          }
        }

        const attrKey = inferByAttributes(el, labels[i]);
        if (attrKey && data[attrKey] && isCompatibleValue(el, attrKey, data[attrKey])) {
          candidates.push({ idx: i, key: attrKey, score: 62 + pinBoost });
        }
      });

      // Sort highest confidence matches first (PIN code gets +5 boost so postal AJAX fires earliest)
      candidates.sort((a, b) => b.score - a.score);

      for (const cand of candidates) {
        if (usedInputs.has(cand.idx) || usedKeys.has(cand.key)) continue;
        const el = inputs[cand.idx];
        setNativeValue(el, data[cand.key]);
        usedInputs.add(cand.idx);
        usedKeys.add(cand.key);
        filled++;
      }

      if (data.pincode && (data.city || data.state)) {
        [250, 700].forEach((delay) => {
          setTimeout(() => {
            if (myGen !== fillGen) return;
            inputs.forEach((el, i) => {
              if (el.disabled || ('readOnly' in el && el.readOnly) || !labels[i]) return;
              if (data.city && scoreMatch(labels[i], SYNONYMS.city) >= 65 && !el.value) setNativeValue(el, data.city, false);
              if (data.state && scoreMatch(labels[i], SYNONYMS.state) >= 65 && !el.value) setNativeValue(el, data.state, false);
            });
          }, delay);
        });
      }


      // Dynamic MutationObserver: catches fields mounted asynchronously by React/Next.js after PIN or section expansion
      if (typeof MutationObserver !== 'undefined' && document.body) {
        let obsPasses = 0;
        const obs = new MutationObserver(() => {
          if (myGen !== fillGen || obsPasses >= 2) { obs.disconnect(); return; }
          const newInputs = Array.from(document.querySelectorAll('input, textarea, select')) as Array<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
          let extra = 0;
          for (const el of newInputs) {
            if (el.dataset.dfFilled === '1' || el.value || el.disabled || ('readOnly' in el && el.readOnly) || isIgnoredElement(el)) continue;
            const lbl = getFieldLabel(el);
            if (!lbl) continue;
            for (const [ck, kws] of Object.entries(SYNONYMS)) {
              if (!data[ck] || usedKeys.has(ck)) continue;
              if (scoreMatch(lbl, kws, ck) >= 75 && isCompatibleValue(el, ck, data[ck])) {
                setNativeValue(el, data[ck]);
                usedKeys.add(ck);
                extra++;
                break;
              }
            }
          }
          if (extra > 0) obsPasses++;
        });
        obs.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => obs.disconnect(), 1200);
      }

      if (blockedPhone && filled > 0) showToast(`XFILL // INJECTED ${filled} FIELDS · BLOCKED BAD # (${blockedPhone})`);
      else if (blockedPhone && filled === 0) showToast(`XFILL // KILLSWITCH: INVALID NUMBER (${blockedPhone})`);
      else if (filled > 0) showToast(`XFILL // INJECTED ${filled} FIELDS`);
      return filled;
    }

    function openFloatingXFill() {
      const existing = document.getElementById("xfill-floating-panel");
      if (existing) { existing.remove(); return; }

      const getHomePos = () => ({ left: Math.max(12, window.innerWidth - 376), top: 12 });
      const homePos = getHomePos();

      const panel = document.createElement("div");
      panel.id = "xfill-floating-panel";
      panel.setAttribute("data-xfill-ignore", "true");
      Object.assign(panel.style, {
        position: "fixed",
        top: homePos.top + "px",
        left: homePos.left + "px",
        width: "352px",
        background: "linear-gradient(165deg, rgba(22, 26, 35, 0.92) 0%, rgba(10, 12, 16, 0.95) 100%)",
        backdropFilter: "blur(28px) saturate(180%)",
        color: "#ffffff",
        border: "1px solid rgba(255, 255, 255, 0.22)",
        borderRadius: "14px",
        boxShadow: "0 28px 70px rgba(0, 0, 0, 0.85)",
        zIndex: "2147483647",
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
        padding: "13px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      });

      const header = document.createElement("div");
      Object.assign(header.style, {
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "6px 9px", borderRadius: "9px",
        background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.12)",
        cursor: "grab", userSelect: "none",
      });

      const title = document.createElement("span");
      title.textContent = "XFILL // FLOATING ENGINE";
      Object.assign(title.style, { fontWeight: "800", fontSize: "10.5px", letterSpacing: "0.08em" });

      const hdrBtns = document.createElement("div");
      Object.assign(hdrBtns.style, { display: "flex", gap: "5px" });

      const mkBtn = (label: string, primary = false) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        Object.assign(b.style, {
          background: primary ? "#ffffff" : "rgba(255, 255, 255, 0.08)",
          color: primary ? "#09090b" : "#ffffff",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          borderRadius: "6px",
          padding: "5px 9px",
          fontSize: "10px",
          fontWeight: "800",
          letterSpacing: "0.06em",
          cursor: "pointer",
        });
        return b;
      };

      const dockBtn = mkBtn("DOCK");
      const closeBtn = mkBtn("CLOSE");
      closeBtn.onclick = () => panel.remove();
      dockBtn.onclick = () => {
        const home = getHomePos();
        panel.style.left = home.left + "px";
        panel.style.top = home.top + "px";
      };
      hdrBtns.append(dockBtn, closeBtn);
      header.append(title, hdrBtns);

      const box = document.createElement("textarea");
      box.rows = 3;
      box.placeholder = "Paste customer order text...";
      Object.assign(box.style, {
        width: "100%", boxSizing: "border-box", borderRadius: "8px",
        border: "1px solid rgba(255,255,255,0.2)", background: "#ffffff", color: "#09090b",
        padding: "8px", fontSize: "12px", resize: "none",
      });

      const rowBtns = document.createElement("div");
      Object.assign(rowBtns.style, { display: "grid", gridTemplateColumns: "1fr 1fr 0.8fr", gap: "6px" });
      const fillBtn = mkBtn("AUTO-FILL", true);
      const undoBtn = mkBtn("UNDO");
      const clearBtn = mkBtn("CLEAR");

      fillBtn.onclick = async () => {
        const raw = box.value.trim();
        if (raw) {
          const parsed = await parseAnyClipboardData(raw);
          if (parsed.rows.length) {
            const det = autoDetectMapping(parsed.headers);
            chrome.storage?.local?.set({ orders: parsed.rows, headers: parsed.headers, currentIndex: 0, mapping: det });
            fillOrder(parsed.rows[0], det);
            return;
          }
        }
        chrome.storage?.local?.get(["orders", "currentIndex", "mapping"], (st: any) => {
          const row = st?.orders?.[st?.currentIndex || 0];
          if (row) fillOrder(row, st?.mapping || {});
          else showToast("XFILL // PASTE ORDER FIRST");
        });
      };
      undoBtn.onclick = () => undoLastFill();
      clearBtn.onclick = () => { box.value = ""; };
      rowBtns.append(fillBtn, undoBtn, clearBtn);

      panel.append(header, box, rowBtns);
      document.body.appendChild(panel);

      let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
      header.addEventListener("mousedown", (e) => {
        if (e.target === closeBtn || e.target === dockBtn) return;
        dragging = true;
        header.style.cursor = "grabbing";
        const rect = panel.getBoundingClientRect();
        origLeft = rect.left; origTop = rect.top;
        startX = e.clientX; startY = e.clientY;
      });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        panel.style.left = Math.max(0, origLeft + (e.clientX - startX)) + "px";
        panel.style.top = Math.max(0, origTop + (e.clientY - startY)) + "px";
      });
      window.addEventListener("mouseup", () => {
        if (!dragging) return;
        dragging = false;
        header.style.cursor = "grab";
      });
    }

    document.addEventListener("copy", () => {
      try {
        const sel = String(window.getSelection()?.toString() || "").trim();
        if (sel.length >= 4) chrome.storage?.local?.set({ lastCopiedText: sel, lastCopiedAt: Date.now() });
      } catch {}
    }, true);

    window.addEventListener("message", (e: MessageEvent) => {
      if (e.source !== window) return;
      if (e?.data?.type === "XFILL_COPIED") {
        const txt = String(e.data.text || "").trim();
        if (txt.length >= 4) chrome.storage?.local?.set({ lastCopiedText: txt, lastCopiedAt: Date.now() });
      }
    });

    async function runShortcutParseAndFill() {
      let clip = "";
      try { clip = (await navigator.clipboard.readText()).trim(); } catch {}
      if (!clip) {
        try {
          const ta = document.createElement("textarea");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.focus();
          document.execCommand("paste");
          clip = (ta.value || "").trim();
          ta.remove();
        } catch {}
      }
      if (!clip) {
        try {
          const ta = document.createElement("textarea");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.focus();
          document.execCommand("paste");
          clip = (ta.value || "").trim();
          ta.remove();
        } catch {}
      }

      const st: any = await new Promise((res) =>
        chrome.storage?.local?.get(["orders", "headers", "currentIndex", "mapping", "lastShortcutClip", "lastCopiedText", "isPro", "trialDaysLeft", "syncCount", "licenseKey"], res)
      );
      if (!clip && st?.lastCopiedText) clip = String(st.lastCopiedText).trim();

      let orders: any[] = st?.orders || [];
      let currentIndex: number = st?.currentIndex || 0;
      let mapping: any = st?.mapping || {};

      if (clip && (clip !== st?.lastShortcutClip || !orders.length)) {
        const parsed = await parseAnyClipboardData(clip);
        if (parsed.rows.length > 0) {
          orders = parsed.rows;
          currentIndex = 0;
          mapping = autoDetectMapping(parsed.headers);
          await chrome.storage?.local?.set({
            orders,
            headers: parsed.headers,
            currentIndex: 0,
            mapping,
            lastShortcutClip: clip,
          });
        }
      }

      if (!st?.isPro && Number(st?.trialDaysLeft || 0) <= 0 && Number(st?.syncCount || 0) >= 15) {
        showToast("XFILL // FREE LIMIT (15/DAY) REACHED · UPGRADE TO PRO");
        return 0;
      }
      const row = orders[currentIndex];
      if (!row) {
        showToast("XFILL // COPY AN ORDER FIRST");
        return 0;
      }

      const count = fillOrder(row, mapping);
      if (count > 0) {
        const nextSync = Number(st?.syncCount || 0) + 1;
        chrome.storage?.local?.set({ syncCount: nextSync });
        if (!st?.isPro && st?.licenseKey) {
          fetch("https://" + "getdropfill" + ".vercel.app/api/sync-log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ licenseKey: st.licenseKey, portal: window.location.hostname }),
          }).catch(() => {});
        }
      }
      if (count > 0 && orders.length > 1) {
        const nextIdx = currentIndex < orders.length - 1 ? currentIndex + 1 : 0;
        await chrome.storage?.local?.set({ currentIndex: nextIdx });
        showToast(`XFILL // FILLED ${count} -> NEXT: ${nextIdx + 1}/${orders.length}`);
      }
      return count;
    }

    let shortcutLock = false;
    document.addEventListener("keydown", async (e) => {
      const isAltShiftF = e.altKey && e.shiftKey && (e.code === "KeyF" || e.key.toLowerCase() === "f");
      const isAltX = e.altKey && !e.ctrlKey && !e.metaKey && (e.code === "KeyX" || e.key.toLowerCase() === "x");
      const isAltZ = e.altKey && !e.ctrlKey && !e.metaKey && (e.code === "KeyZ" || e.key.toLowerCase() === "z");

      if (isAltZ) {
        e.preventDefault();
        e.stopPropagation();
        undoLastFill();
        return;
      }

      if (!isAltShiftF && !isAltX) return;
      e.preventDefault();
      e.stopPropagation();
      if (shortcutLock) return;
      shortcutLock = true;
      try { await runShortcutParseAndFill(); } finally { setTimeout(() => { shortcutLock = false; }, 350); }
    }, true);

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg.action === "TOGGLE_FLOAT") {
        openFloatingXFill();
        sendResponse({ ok: true });
        return true;
      }
      if (msg?.action === 'RUN_SHORTCUT') {
        runShortcutParseAndFill().then((filledCount) => sendResponse({ ok: filledCount > 0, filledCount }));
        return true;
      }
      if (msg?.action === 'UNDO_FILL') {
        sendResponse({ success: true, restoredCount: undoLastFill() });
        return true;
      }
      if (msg?.action === 'FILL_ROW' || msg?.type === 'FILL_ORDER' || msg?.row || msg?.order || msg?.data) {
        sendResponse({ success: true, filledCount: fillOrder(msg.row || msg.order || msg.data || msg, msg.defaults, msg.mapping) });
        return true;
      }
      return true;
    });
  },
});
