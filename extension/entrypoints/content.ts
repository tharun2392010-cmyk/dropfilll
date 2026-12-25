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
      altPhone: ['alt phone', 'alternate phone', 'alternate mobile', 'secondary phone', 'phone 2', 'mobile 2'],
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
      'tamil nadu': ['tn', 'tamilnadu', '33'], 'karnataka': ['ka', '29'], 'maharashtra': ['mh', '27'],
      'delhi': ['dl', 'new delhi', '07'], 'kerala': ['kl', '32'], 'telangana': ['ts', 'tg', '36'],
      'andhra pradesh': ['ap', '37'], 'gujarat': ['gj', '24'], 'rajasthan': ['rj', '08'],
      'uttar pradesh': ['up', '09'], 'west bengal': ['wb', '19'], 'punjab': ['pb', '03'], 'haryana': ['hr', '06'],
    };

    function isValidPhoneNumber(raw: string): boolean {
      const digits = String(raw || '').replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) return false;
      if (/^(\d)\1+$/.test(digits)) return false;
      const tail10 = digits.slice(-10);
      const blocked = new Set(['0000000000']);
      if (blocked.has(tail10)) return false;
      return true;
    }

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

      if (learnedValues[fieldKey] !== rawVal) {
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
    const isVisible = (el: HTMLElement) => {
      const st = window.getComputedStyle(el);
      return st.display !== 'none' && st.visibility !== 'hidden' && el.offsetParent !== null;
    };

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
      const wrap = el.closest('div, td, li, fieldset, .form-group, .MuiFormControl-root');
      if (wrap) {
        const near = wrap.querySelector('label, span, legend, th');
        if (near && near !== el && (near.textContent || '').length < 60) parts.push(near.textContent || '');
      }
      return norm(parts.join(' '));
    }

    function inferByAttributes(el: HTMLElement, label: string): string {
      const type = (el.getAttribute('type') || '').toLowerCase();
      const maxLen = (el as HTMLInputElement).maxLength;
      const inputMode = (el.getAttribute('inputmode') || '').toLowerCase();
      if (type === 'email') return 'email';
      if (type === 'tel') return 'phone';
      if (maxLen === 6 && (inputMode === 'numeric' || type === 'number' || !label)) return 'pincode';
      if (maxLen === 10 && (inputMode === 'tel' || inputMode === 'numeric')) return 'phone';
      if (el instanceof HTMLTextAreaElement && !label) return 'address';
      return '';
    }

    function scoreMatch(label: string, keywords: string[]): number {
      let best = 0;
      const tokens = label.split(' ').filter(t => t.length >= 2);
      for (const kw of keywords) {
        if (label === kw) return 100;
        if (label.includes(kw)) { best = Math.max(best, 72 + kw.length); continue; }
        for (const kt of kw.split(' ').filter(t => t.length >= 3)) {
          const stem = kt.slice(0, 4);
          if (tokens.some(lt => lt.startsWith(stem) || kt.startsWith(lt.slice(0, 4)))) best = Math.max(best, 48);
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

    function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string, recordUndo = true) {
      if (recordUndo) {
        undoSnapshot.push({ el, prevVal: el.value, prevChecked: el instanceof HTMLInputElement ? el.checked : undefined });
      }
      if (el instanceof HTMLSelectElement) {
        const target = val.toLowerCase().trim();
        const aliases = [target, ...(STATE_CODES[target] || [])];
        const opt = Array.from(el.options).find(o => aliases.some(a => o.value.toLowerCase() === a || o.text.toLowerCase() === a || (a.length >= 3 && o.text.toLowerCase().includes(a))));
        if (opt) el.value = opt.value;
      } else {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        let finalVal = val;
        if (el instanceof HTMLInputElement && el.maxLength === 10 && /\d{10,}/.test(val.replace(/\D/g, ''))) finalVal = val.replace(/\D/g, '').slice(-10);
        if (el instanceof HTMLInputElement && el.maxLength === 6 && /\d{6}/.test(val.replace(/\D/g, ''))) finalVal = val.replace(/\D/g, '').slice(0, 6);
        if (setter) setter.call(el, finalVal); else el.value = finalVal;
        if ((el as any)._valueTracker) (el as any)._valueTracker.setValue("");
      }
      el.dispatchEvent(new Event('focus', { bubbles: true }));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowDown' }));
      el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      if (el.getAttribute('role') === 'combobox' || el.getAttribute('aria-autocomplete') || el.closest('[class*="select"], [class*="Select"]')) {
        setTimeout(() => {
          const opts = Array.from(document.querySelectorAll('[role="option"], .MuiAutocomplete-option, [class*="option"], [class*="menu"] div')) as HTMLElement[];
          const match = opts.find(o => o.textContent && o.textContent.toLowerCase().includes(val.toLowerCase()) && o.textContent.length < 60);
          if (match) match.click();
        }, 120);
      }
      el.dispatchEvent(new Event('blur', { bubbles: true }));
      const prevOutline = el.style.outline, prevBg = el.style.backgroundColor;
      el.style.transition = 'outline 0.2s ease, background-color 0.3s ease';
      el.style.outline = '2px solid #000000';
      el.dataset.dfFilled = '1';
      flashFieldIndicator(el);
      el.style.backgroundColor = '#f4f4f5';
      setTimeout(() => { el.style.outline = prevOutline; el.style.backgroundColor = prevBg; }, 1400);
    }

    function undoLastFill(): number {
      let fallbackCount = 0;
      document.querySelectorAll('[data-df-filled="1"]').forEach((node) => {
        const el = node as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        if (el.type === "radio" || el.type === "checkbox") (el as HTMLInputElement).checked = false;
        else setNativeValue(el, "");
        delete el.dataset.dfFilled;
        fallbackCount++;
      });
      if (fallbackCount > 0) return fallbackCount;

      if (!undoSnapshot.length) return 0;
      const count = undoSnapshot.length;
      for (const item of undoSnapshot) {
        if (item.el instanceof HTMLInputElement && item.prevChecked !== undefined) {
          item.el.checked = item.prevChecked;
          item.el.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
          const proto = item.el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
          if (setter && !(item.el instanceof HTMLSelectElement)) setter.call(item.el, item.prevVal);
          else item.el.value = item.prevVal;
          if ((item.el as any)._valueTracker) (item.el as any)._valueTracker.setValue("");
          item.el.dispatchEvent(new Event("input", { bubbles: true }));
          item.el.dispatchEvent(new Event("change", { bubbles: true }));
        }
        delete item.el.dataset.dfFilled;
      }
      undoSnapshot = [];
      return count;
    }

    function fillOrder(order: Record<string, any>, defaults?: Record<string, any>): number {
      undoSnapshot = [];
      const merged = { ...(defaults || {}), ...(order || {}) };
      const data: Record<string, string> = {};
      const sanitize = (v: any) => String(v ?? '').replace(/[<>\x00-\x1F\x7F]/g, '').trim().slice(0, 300);

      for (const [k, v] of Object.entries(merged)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        if (v === undefined || v === null || sanitize(v) === '') continue;
        if (SYNONYMS[k]) { data[k] = sanitize(v); continue; }
        let bestKey = '', bestScore = 0;
        for (const [ck, kws] of Object.entries(SYNONYMS)) {
          const s = scoreMatch(norm(k), kws);
          if (s > bestScore) { bestScore = s; bestKey = ck; }
        }
        if (bestKey && bestScore >= 48 && !data[bestKey]) data[bestKey] = sanitize(v);
      }

      // Derive First Name & Last Name automatically from Customer Name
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

      if (addr1Idx !== -1 && data.address && hasAddr2) {
        const maxLen = (inputs[addr1Idx] as HTMLInputElement).maxLength;
        if (maxLen > 10 && maxLen < 120 && data.address.length > maxLen) {
          const cut = data.address.lastIndexOf(' ', maxLen);
          const splitAt = cut > 10 ? cut : maxLen;
          const overflow = data.address.slice(splitAt).trim();
          data.address = data.address.slice(0, splitAt).trim();
          data.address2 = [overflow, data.address2].filter(Boolean).join(', ');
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
      const orderedIndices = inputs.map((_, idx) => idx).sort((a, b) => (scoreMatch(labels[a], SYNONYMS.pincode) >= 60 ? 0 : 1) - (scoreMatch(labels[b], SYNONYMS.pincode) >= 60 ? 0 : 1));

      orderedIndices.forEach((i) => {
        const el = inputs[i];
        if (el.disabled || ('readOnly' in el && el.readOnly)) return;

        if (el instanceof HTMLInputElement && el.type === 'radio') {
          const mode = (data.paymentMode || 'COD').toLowerCase();
          const rt = norm(`${el.value} ${el.name} ${labels[i]}`);
          if ((mode === 'cod' && (rt.includes('cod') || rt.includes('cash on delivery'))) || (mode === 'prepaid' && (rt.includes('prepaid') || rt.includes('online')))) {
            undoSnapshot.push({ el, prevVal: el.value, prevChecked: el.checked });
            el.click(); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); filled++;
          }
          return;
        }

        const directLearned = (el.name && learnedValues[el.name]) || (el.id && learnedValues[el.id]) || (labels[i] && learnedValues[labels[i]]);
        if (directLearned && !el.value) {
          setNativeValue(el, directLearned);
          filled++;
          return;
        }
        let bestKey = (el.name && learnedMap[el.name]) || learnedMap[labels[i]] || '';
        let bestScore = bestKey && data[bestKey] && !usedKeys.has(bestKey) ? 100 : 0;

        if (!bestScore && labels[i]) {
          for (const [ck, kws] of Object.entries(SYNONYMS)) {
            if (!data[ck] || usedKeys.has(ck)) continue;
            if (ck === 'customerName' && (hasFirstName || hasLastName)) continue;
            const s = scoreMatch(labels[i], kws);
            if (s > bestScore) { bestScore = s; bestKey = ck; }
          }
        }

        if (!bestScore) {
          const attrKey = inferByAttributes(el, labels[i]);
          if (attrKey && data[attrKey] && !usedKeys.has(attrKey)) { bestKey = attrKey; bestScore = 60; }
        }

        if (bestKey === 'landmark' && data.city && data.landmark && data.landmark.toLowerCase() === data.city.toLowerCase()) { bestKey = ''; }
        if (bestKey && bestScore >= 65 && data[bestKey] && isCompatibleValue(el, bestKey, data[bestKey])) {
          setNativeValue(el, data[bestKey]);
          usedKeys.add(bestKey);
          filled++;
        } else {
          const fKey = el.name || el.id || labels[i];
          const learnedVal = (fKey && learnedValues[fKey]) || (labels[i] && learnedValues[labels[i]]);
          if (learnedVal && !el.value) {
            setNativeValue(el, learnedVal);
            filled++;
          }
        }
      });

      // Double anti-overwrite lock for slow AJAX PIN lookups (250ms & 700ms)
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

      if (blockedPhone && filled > 0) showToast(`XFILL // INJECTED ${filled} FIELDS · BLOCKED BAD # (${blockedPhone})`);
      else if (blockedPhone && filled === 0) showToast(`XFILL // KILLSWITCH: INVALID NUMBER (${blockedPhone})`);
      else if (filled > 0) showToast(`XFILL // INJECTED ${filled} FIELDS`);
      return filled;
    }

    
    // Draggable Floating XFill Panel (Flagship Smoked Glass + Magnetic Snap-Back)
    function openFloatingXFill() {
      const existing = document.getElementById("xfill-floating-panel");
      if (existing) { existing.remove(); return; }

      const panel = document.createElement("div");
      panel.id = "xfill-floating-panel";
      panel.setAttribute("data-xfill-ignore", "true");
      Object.assign(panel.style, {
        position: "fixed",
        top: "6px",
        right: "24px",
        width: "352px",
        background: "linear-gradient(165deg, rgba(22, 26, 35, 0.88) 0%, rgba(10, 12, 16, 0.92) 100%)",
        backdropFilter: "blur(28px) saturate(180%)",
        WebkitBackdropFilter: "blur(28px) saturate(180%)",
        color: "#ffffff",
        border: "1px solid rgba(255, 255, 255, 0.22)",
        borderTopColor: "rgba(255, 255, 255, 0.38)",
        borderRadius: "14px",
        boxShadow: "0 28px 70px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.24)",
        zIndex: "2147483647",
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
        padding: "13px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      });

      const header = document.createElement("div");
      header.setAttribute("data-xfill-ignore", "true");
      Object.assign(header.style, {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 9px",
        borderRadius: "9px",
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        cursor: "grab",
        userSelect: "none",
      });

      const titleWrap = document.createElement("div");
      Object.assign(titleWrap.style, { display: "flex", alignItems: "center", gap: "7px" });

      const dot = document.createElement("span");
      Object.assign(dot.style, {
        width: "7px",
        height: "7px",
        borderRadius: "999px",
        backgroundColor: "#ffffff",
        boxShadow: "0 0 8px rgba(255,255,255,0.8)",
      });

      const title = document.createElement("span");
      title.textContent = "XFILL // FLOATING ENGINE";
      Object.assign(title.style, { fontWeight: "800", fontSize: "10.5px", letterSpacing: "0.08em", color: "#ffffff" });

      titleWrap.appendChild(dot);
      titleWrap.appendChild(title);

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "CLOSE";
      Object.assign(closeBtn.style, {
        background: "rgba(255, 255, 255, 0.06)",
        color: "#e2e8f0",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        borderRadius: "6px",
        padding: "4px 9px",
        fontSize: "9.5px",
        fontWeight: "800",
        letterSpacing: "0.06em",
        cursor: "pointer",
      });
      closeBtn.onmouseenter = () => { closeBtn.style.background = "rgba(255,255,255,0.16)"; closeBtn.style.color = "#ffffff"; };
      closeBtn.onmouseleave = () => { closeBtn.style.background = "rgba(255,255,255,0.06)"; closeBtn.style.color = "#e2e8f0"; };
      closeBtn.onclick = () => panel.remove();

      const hdrBtns = document.createElement("div");
      Object.assign(hdrBtns.style, { display: "flex", gap: "5px" });

      const dockBtn = document.createElement("button");
      dockBtn.type = "button";
      dockBtn.textContent = "DOCK";
      Object.assign(dockBtn.style, {
        background: "rgba(255, 255, 255, 0.08)",
        color: "#ffffff",
        border: "1px solid rgba(255, 255, 255, 0.22)",
        borderRadius: "6px",
        padding: "4px 8px",
        fontSize: "9.5px",
        fontWeight: "800",
        letterSpacing: "0.06em",
        cursor: "pointer",
      });
      dockBtn.onclick = () => {
        panel.style.transition = "all 0.28s cubic-bezier(0.2, 0.85, 0.25, 1)";
        panel.style.left = "auto";
        panel.style.right = "24px";
        panel.style.top = "24px";
      };

      hdrBtns.appendChild(dockBtn);
      hdrBtns.appendChild(closeBtn);
      header.appendChild(titleWrap);
      header.appendChild(hdrBtns);

      const ta = document.createElement("textarea");
      ta.rows = 3;
      ta.placeholder = "Paste customer order text...";
      ta.setAttribute("data-xfill-ignore", "true");
      Object.assign(ta.style, {
        width: "100%",
        backgroundColor: "rgba(255, 255, 255, 0.97)",
        color: "#09090b",
        border: "1.5px solid rgba(255, 255, 255, 0.7)",
        borderRadius: "9px",
        padding: "9px 11px",
        fontSize: "12px",
        fontWeight: "600",
        lineHeight: "1.45",
        resize: "none",
        outline: "none",
        boxSizing: "border-box",
        boxShadow: "0 4px 14px rgba(0,0,0,0.3), inset 0 1px 2px rgba(0,0,0,0.06)",
      });

      const primaryRow = document.createElement("div");
      Object.assign(primaryRow.style, { display: "grid", gridTemplateColumns: "1fr 1.25fr", gap: "7px" });

      const parseBtn = document.createElement("button");
      parseBtn.type = "button";
      parseBtn.textContent = "PARSE";
      Object.assign(parseBtn.style, {
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(12px)",
        color: "#ffffff",
        border: "1px solid rgba(255, 255, 255, 0.28)",
        borderRadius: "8px",
        padding: "9px 12px",
        fontSize: "11px",
        fontWeight: "800",
        letterSpacing: "0.05em",
        cursor: "pointer",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18)",
      });

      const fillBtn = document.createElement("button");
      fillBtn.type = "button";
      fillBtn.textContent = "AUTO-FILL";
      Object.assign(fillBtn.style, {
        background: "linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)",
        color: "#09090b",
        border: "1px solid #ffffff",
        borderRadius: "8px",
        padding: "9px 12px",
        fontSize: "11px",
        fontWeight: "800",
        letterSpacing: "0.05em",
        cursor: "pointer",
        boxShadow: "0 6px 20px rgba(255,255,255,0.22), inset 0 1px 0 #ffffff",
      });

      const utilityRow = document.createElement("div");
      Object.assign(utilityRow.style, { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "7px" });

      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.textContent = "UNDO FILL";
      Object.assign(undoBtn.style, {
        width: "100%",
        background: "rgba(255, 255, 255, 0.04)",
        color: "#cbd5e1",
        border: "1px solid rgba(255, 255, 255, 0.14)",
        borderRadius: "7px",
        padding: "6px 10px",
        fontSize: "10px",
        fontWeight: "700",
        letterSpacing: "0.06em",
        cursor: "pointer",
      });
      undoBtn.onmouseenter = () => { undoBtn.style.background = "rgba(255,255,255,0.11)"; undoBtn.style.color = "#ffffff"; };
      undoBtn.onmouseleave = () => { undoBtn.style.background = "rgba(255,255,255,0.04)"; undoBtn.style.color = "#cbd5e1"; };

      const status = document.createElement("div");
      Object.assign(status.style, { fontSize: "11px", fontWeight: "700", color: "#e2e8f0", minHeight: "14px", paddingLeft: "2px" });

      let floatOrders: any[] = [];
      let floatIdx = 0;
      let floatMap: any = {};

      parseBtn.onclick = async () => {
        status.style.color = "#cbd5e1";
        status.textContent = "PARSING...";
        const txt = ta.value.trim();
        if (!txt) { status.style.color = "#fca5a5"; status.textContent = "Paste order text first."; return; }
        const parsed = await parseAnyClipboardData(txt);
        if (!parsed.rows.length) { status.style.color = "#fca5a5"; status.textContent = "No order detected."; return; }
        floatOrders = parsed.rows;
        floatIdx = 0;
        floatMap = autoDetectMapping(parsed.headers);
        chrome.storage?.local?.set({ orders: floatOrders, headers: parsed.headers, currentIndex: 0, mapping: floatMap });
        status.style.color = "#86efac";
        status.textContent = `Parsed ${floatOrders.length} order(s). Ready to auto-fill.`;
      };

      fillBtn.onclick = async () => {
        status.style.color = "#cbd5e1";
        status.textContent = "FILLING...";
        if (!floatOrders.length && ta.value.trim()) {
          const parsed = await parseAnyClipboardData(ta.value.trim());
          if (parsed.rows.length) {
            floatOrders = parsed.rows;
            floatIdx = 0;
            floatMap = autoDetectMapping(parsed.headers);
          }
        }
        if (!floatOrders.length) {
          const st: any = await new Promise((res) => chrome.storage?.local?.get(["orders", "currentIndex", "mapping"], res));
          if (st?.orders?.length) {
            floatOrders = st.orders;
            floatIdx = st.currentIndex || 0;
            floatMap = st.mapping || {};
          }
        }
        const row = floatOrders[floatIdx];
        if (!row) { status.style.color = "#fca5a5"; status.textContent = "Paste & Parse first."; return; }
        const count = fillOrder(row, floatMap);
        status.style.color = count > 0 ? "#86efac" : "#fca5a5";
        status.textContent = count > 0 ? `Filled ${count} fields.` : "No matching fields on page.";
      };

      undoBtn.onclick = () => {
        const restored = undoLastFill();
        status.style.color = "#ffffff";
        status.textContent = restored ? `Undid ${restored} fields.` : "Nothing to undo.";
      };

      primaryRow.appendChild(parseBtn);
      primaryRow.appendChild(fillBtn);
      utilityRow.appendChild(undoBtn);
      panel.appendChild(header);
      panel.appendChild(ta);
      panel.appendChild(primaryRow);
      panel.appendChild(utilityRow);
      panel.appendChild(status);
      document.body.appendChild(panel);

      // Initialize with explicit numeric left/top so CSS transitions & magnetic snap always animate smoothly
      const getHomePos = () => ({
        left: Math.max(12, window.innerWidth - panel.offsetWidth - 24),
        top: 6,
      });
      const initPos = getHomePos();
      panel.style.right = "auto";
      panel.style.left = initPos.left + "px";
      panel.style.top = initPos.top + "px";

      dockBtn.onclick = () => {
        const home = getHomePos();
        panel.style.transition = "left 0.26s cubic-bezier(0.2, 0.85, 0.25, 1), top 0.26s cubic-bezier(0.2, 0.85, 0.25, 1)";
        panel.style.left = home.left + "px";
        panel.style.top = home.top + "px";
      };

      let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
      header.addEventListener("mousedown", (e) => {
        if (e.target === closeBtn || e.target === dockBtn) return;
        dragging = true;
        panel.style.transition = "none";
        header.style.cursor = "grabbing";
        const rect = panel.getBoundingClientRect();
        origLeft = rect.left;
        origTop = rect.top;
        startX = e.clientX;
        startY = e.clientY;
        panel.style.left = origLeft + "px";
        panel.style.top = origTop + "px";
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
        const rect = panel.getBoundingClientRect();
        const home = getHomePos();
        if (Math.abs(rect.left - home.left) <= 200 && rect.top <= 140) {
          panel.style.transition = "left 0.26s cubic-bezier(0.2, 0.85, 0.25, 1), top 0.26s cubic-bezier(0.2, 0.85, 0.25, 1)";
          panel.style.left = home.left + "px";
          panel.style.top = home.top + "px";
        }
      });
    }

    
    
    
    // Capture copied text from Ctrl+C or webpage Copy buttons
    document.addEventListener("copy", () => {
      try {
        const sel = String(window.getSelection()?.toString() || "").trim();
        if (sel.length >= 5) chrome.storage?.local?.set({ lastCopiedText: sel });
      } catch {}
    }, true);

    window.addEventListener("message", (e: MessageEvent) => {
      if (e?.data?.type === "XFILL_COPIED") {
        const txt = String(e.data.text || "").trim();
        if (txt.length >= 5) chrome.storage?.local?.set({ lastCopiedText: txt });
      }
    });

    // Global Alt+X or Alt+Shift+F shortcut (runs on document capture phase)
    document.addEventListener("keydown", async (e) => {
      const isAltShiftF = e.altKey && e.shiftKey && (e.code === "KeyF" || e.key.toLowerCase() === "f");
      const isAltX = e.altKey && !e.ctrlKey && !e.metaKey && (e.code === "KeyX" || e.key.toLowerCase() === "x");
      if (!isAltShiftF && !isAltX) return;
      e.preventDefault();
      e.stopPropagation();

      let clip = "";
      try { clip = (await navigator.clipboard.readText()).trim(); } catch {}

      const st: any = await new Promise((res) =>
        chrome.storage?.local?.get(["orders", "headers", "currentIndex", "mapping", "lastShortcutClip", "lastCopiedText"], res)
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
          chrome.storage?.local?.set({
            orders,
            headers: parsed.headers,
            currentIndex: 0,
            mapping,
            lastShortcutClip: clip,
          });
        }
      }

      const row = orders[currentIndex];
      if (!row) {
        showToast("XFILL // COPY AN ORDER FIRST");
        return;
      }

      const count = fillOrder(row, mapping);
      if (count > 0 && orders.length > 1) {
        const nextIdx = currentIndex < orders.length - 1 ? currentIndex + 1 : 0;
        chrome.storage?.local?.set({ currentIndex: nextIdx });
        showToast(`XFILL // FILLED ${count} -> NEXT: ${nextIdx + 1}/${orders.length}`);
      }
    }, true);

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg.action === "TOGGLE_FLOAT") {
        openFloatingXFill();
        sendResponse({ ok: true });
        return true;
      }
      if (msg?.action === 'UNDO_FILL') {
        sendResponse({ success: true, restoredCount: undoLastFill() });
        return true;
      }
      if (msg?.action === 'FILL_ROW' || msg?.type === 'FILL_ORDER' || msg?.row || msg?.order || msg?.data) {
        sendResponse({ success: true, filledCount: fillOrder(msg.row || msg.order || msg.data || msg, msg.defaults) });
        return true;
      }
      return true;
    });
  },
});
