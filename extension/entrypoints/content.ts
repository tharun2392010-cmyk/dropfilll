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
      'tamil nadu': ['tn', 'tamilnadu'], 'karnataka': ['ka'], 'maharashtra': ['mh'],
      'delhi': ['dl', 'new delhi'], 'kerala': ['kl'], 'telangana': ['ts', 'tg'],
      'andhra pradesh': ['ap'], 'gujarat': ['gj'], 'rajasthan': ['rj'],
      'uttar pradesh': ['up'], 'west bengal': ['wb'], 'punjab': ['pb'], 'haryana': ['hr'],
    };

    let lastActiveOrder: Record<string, string> = {};
    let learnedMap: Record<string, string> = {};
    const hostKey = `df_learned_${window.location.hostname}`;

    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get([hostKey], (res) => {
        if (res[hostKey]) learnedMap = res[hostKey];
      });
    }

    document.addEventListener("change", (e) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (!target || !("value" in target) || !Object.keys(lastActiveOrder).length) return;
      const typed = String(target.value || "").trim().toLowerCase();
      if (typed.length < 3) return;
      const sig = getFieldLabel(target);
      if (!sig || learnedMap[sig]) return;
      for (const [canonicalKey, orderVal] of Object.entries(lastActiveOrder)) {
        if (orderVal && orderVal.toLowerCase() === typed) {
          learnedMap[sig] = canonicalKey;
          if (typeof chrome !== "undefined" && chrome.storage?.local) {
            chrome.storage.local.set({ [hostKey]: learnedMap });
          }
          break;
        }
      }
    }, true);

    const norm = (s: string) => s.toLowerCase().replace(/[_:\-\/\\().*]+/g, ' ').replace(/\s+/g, ' ').trim();

    function getFieldLabel(el: HTMLElement): string {
      const parts: string[] = [];
      for (const a of ['name', 'id', 'placeholder', 'aria-label', 'title', 'data-testid']) {
        const v = el.getAttribute(a); if (v) parts.push(v);
      }
      if (el.id) {
        try { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l?.textContent) parts.push(l.textContent); } catch {}
      }
      const pLbl = el.closest('label'); if (pLbl?.textContent) parts.push(pLbl.textContent);
      const prev = el.previousElementSibling; if (prev?.textContent && prev.textContent.length < 60) parts.push(prev.textContent);
      const wrap = el.closest('div, td, li, fieldset');
      if (wrap) {
        const near = wrap.querySelector('label, span, legend, th');
        if (near && near !== el && (near.textContent || '').length < 60) parts.push(near.textContent || '');
      }
      return norm(parts.join(' '));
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

    function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string) {
      if (el instanceof HTMLSelectElement) {
        const target = val.toLowerCase().trim();
        const aliases = [target, ...(STATE_CODES[target] || [])];
        const opt = Array.from(el.options).find(o => aliases.some(a => o.value.toLowerCase() === a || o.text.toLowerCase() === a || (a.length >= 3 && o.text.toLowerCase().includes(a))));
        if (opt) el.value = opt.value;
      } else {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        let finalVal = val;
        if (el instanceof HTMLInputElement && el.maxLength === 10 && /\d{10,}/.test(val.replace(/\D/g, ""))) {
          finalVal = val.replace(/\D/g, "").slice(-10);
        }
        if (setter) setter.call(el, finalVal); else el.value = finalVal;
        if ((el as any)._valueTracker) (el as any)._valueTracker.setValue(val);
      }
      el.dispatchEvent(new Event('focus', { bubbles: true }));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: "Enter" }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      if (el.getAttribute("role") === "combobox" || el.getAttribute("aria-autocomplete")) {
        setTimeout(() => {
          const opt = document.querySelector('[role="option"], .MuiAutocomplete-option, [class*="option"]') as HTMLElement | null;
          if (opt && opt.textContent?.toLowerCase().includes(val.toLowerCase())) opt.click();
        }, 180);
      }
      el.dispatchEvent(new Event('blur', { bubbles: true }));
      const prevOutline = el.style.outline;
      const prevBg = el.style.backgroundColor;
      el.style.transition = "outline 0.2s ease, background-color 0.3s ease";
      el.style.outline = "2px solid #2563eb";
      el.style.backgroundColor = "#eff6ff";
      setTimeout(() => { el.style.outline = prevOutline; el.style.backgroundColor = prevBg; }, 1600);
    }

    function fillOrder(order: Record<string, any>, defaults?: Record<string, any>): number {
      const merged = { ...(defaults || {}), ...(order || {}) };
      if (!merged.weight && defaults?.defaultWeight) merged.weight = defaults.defaultWeight;
      if (!merged.length && defaults?.defaultLength) merged.length = defaults.defaultLength;
      if (!merged.breadth && defaults?.defaultBreadth) merged.breadth = defaults.defaultBreadth;
      if (!merged.height && defaults?.defaultHeight) merged.height = defaults.defaultHeight;
      if (!merged.paymentMode && defaults?.defaultPaymentMode) merged.paymentMode = defaults.defaultPaymentMode;

      const data: Record<string, string> = {};
      const sanitize = (v: any) => String(v ?? "").replace(/[<>\x00-\x1F\x7F]/g, "").trim().slice(0, 300);
      for (const [k, v] of Object.entries(merged)) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
        if (v === undefined || v === null || sanitize(v) === "") continue;
        if (SYNONYMS[k]) { data[k] = sanitize(v); continue; }
        lastActiveOrder = { ...data };
        let bestKey = learnedMap[labels[i]] || '';
        let bestScore = bestKey && data[bestKey] ? 100 : 0;
        if (!bestScore) {
          for (const [ck, kws] of Object.entries(SYNONYMS)) {
          const s = scoreMatch(norm(k), kws);
          if (s > bestScore) { bestScore = s; bestKey = ck; }
          }
        }
        if (bestKey && bestScore >= 48 && !data[bestKey]) data[bestKey] = String(v).trim();
      }

      function collectDeepInputs(root: Document | ShadowRoot): Array<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> {
        const found: Array<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> = [];
        root.querySelectorAll("*").forEach((node) => {
          if (node.matches('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea, select')) {
            found.push(node as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement);
          }
          if ((node as HTMLElement).shadowRoot) {
            found.push(...collectDeepInputs((node as HTMLElement).shadowRoot!));
          }
          if (node.tagName === "IFRAME") {
            try {
              const doc = (node as HTMLIFrameElement).contentDocument;
              if (doc) found.push(...collectDeepInputs(doc));
            } catch {}
          }
        });
        return found;
      }
      const inputs = collectDeepInputs(document);
      const labels = inputs.map(getFieldLabel);
      if (!labels.some(l => scoreMatch(l, SYNONYMS.address2) >= 72) && data.address2) data.address = [data.address, data.address2].filter(Boolean).join(', ');
      if (!labels.some(l => scoreMatch(l, SYNONYMS.landmark) >= 72) && data.landmark) data.address = [data.address, data.landmark].filter(Boolean).join(', ');

      let filled = 0;
      const orderedIndices = inputs.map((_, idx) => idx).sort((a, b) => {
        const aPin = scoreMatch(labels[a], SYNONYMS.pincode) >= 60 ? 0 : 1;
        const bPin = scoreMatch(labels[b], SYNONYMS.pincode) >= 60 ? 0 : 1;
        return aPin - bPin;
      });
      orderedIndices.forEach((i) => {
        const el = inputs[i];
        if (el.disabled || ('readOnly' in el && el.readOnly) || !labels[i]) return;
        if (el instanceof HTMLInputElement && el.type === 'radio') {
          const mode = (data.paymentMode || 'COD').toLowerCase();
          const rt = norm(`${el.value} ${el.name} ${labels[i]}`);
          if ((mode === 'cod' && (rt.includes('cod') || rt.includes('cash on delivery'))) || (mode === 'prepaid' && (rt.includes('prepaid') || rt.includes('online')))) {
            el.click(); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); filled++;
          }
          return;
        }
        let bestKey = '', bestScore = 0;
        for (const [ck, kws] of Object.entries(SYNONYMS)) {
          if (!data[ck]) continue;
          const s = scoreMatch(labels[i], kws);
          if (s > bestScore) { bestScore = s; bestKey = ck; }
        }
        if (bestKey && bestScore >= 48) { setNativeValue(el, data[bestKey]); filled++; }
      });
      // Stage 2 Cascade: Re-apply City & State after 380ms in case Pincode lookup overwrote or unlocked them
      if (data.pincode && (data.city || data.state)) {
        setTimeout(() => {
          inputs.forEach((el, i) => {
            if (el.disabled || ('readOnly' in el && el.readOnly) || !labels[i]) return;
            if (data.city && scoreMatch(labels[i], SYNONYMS.city) >= 65 && !el.value) {
              setNativeValue(el, data.city);
            }
            if (data.state && scoreMatch(labels[i], SYNONYMS.state) >= 65 && !el.value) {
              setNativeValue(el, data.state);
            }
          });
        }, 380);
      }
      return filled;
    }

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg?.action === 'FILL_ROW' || msg?.type === 'FILL_ORDER' || msg?.row || msg?.order || msg?.data) {
        sendResponse({ success: true, filledCount: fillOrder(msg.row || msg.order || msg.data || msg, msg.defaults) });
      }
      return true;
    });
  },
});
