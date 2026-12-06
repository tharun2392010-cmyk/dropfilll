export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    const SYNONYMS: Record<string, string[]> = {
      orderId: ['order id', 'orderid', 'order no', 'order number', 'awb', 'tracking', 'waybill', 'shipment id', 'dispatch', 'reference', 'ref', 'invoice', 'docket'],
      customerName: ['customer name', 'customername', 'consignee', 'receiver', 'recipient', 'buyer', 'client', 'patron', 'user name', 'full name', 'person', 'to name', 'name'],
      phone: ['phone', 'mobile', 'tel', 'telephone', 'contact', 'whatsapp', 'cell', 'ph no', 'mob no', 'number'],
      address: ['address', 'shipping address', 'delivery address', 'drop address', 'street', 'locality', 'addr', 'house', 'flat', 'building', 'road', 'landmark', 'area', 'location', 'destination'],
      pincode: ['pincode', 'pin code', 'pin', 'zip', 'zipcode', 'postal', 'postcode', 'post', 'area code', 'code'],
      city: ['city', 'town', 'district', 'municipality', 'taluk'],
      state: ['state', 'province', 'region', 'territory'],
      sku: ['sku', 'product sku', 'product code', 'item code', 'product', 'item', 'article', 'model', 'catalog', 'variant'],
      quantity: ['quantity', 'qty', 'units', 'count', 'pcs', 'pieces', 'nos'],
      paymentMode: ['payment', 'payment mode', 'payment type', 'cod', 'prepaid', 'billing'],
      weight: ['weight', 'wt', 'kg', 'mass'],
    };

    function normalizeText(str: string): string {
      return str.toLowerCase().replace(/[_:\-\/\\().*]+/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function getFieldLabel(el: HTMLElement): string {
      const parts: string[] = [];
      for (const attr of ['name', 'id', 'placeholder', 'aria-label', 'title', 'data-testid']) {
        const val = el.getAttribute(attr);
        if (val) parts.push(val);
      }
      if (el.id) {
        const forLbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (forLbl?.textContent) parts.push(forLbl.textContent);
      }
      const parentLbl = el.closest('label');
      if (parentLbl?.textContent) parts.push(parentLbl.textContent);
      const prev = el.previousElementSibling;
      if (prev?.textContent) parts.push(prev.textContent);
      const parentPrev = el.parentElement?.previousElementSibling;
      if (parentPrev?.textContent && parentPrev.textContent.length < 40) parts.push(parentPrev.textContent);
      return normalizeText(parts.join(' '));
    }

    // Score how well a portal label matches a canonical field (supports exact, substring, and word-stem fuzzy overlap)
    function scoreMatch(label: string, keywords: string[]): number {
      let best = 0;
      const labelTokens = label.split(' ').filter(t => t.length >= 2);
      for (const kw of keywords) {
        if (label === kw) return 100;
        if (label.includes(kw)) {
          best = Math.max(best, 70 + kw.length);
          continue;
        }
        const kwTokens = kw.split(' ').filter(t => t.length >= 3);
        for (const kt of kwTokens) {
          const stem = kt.slice(0, 4);
          if (labelTokens.some(lt => lt.startsWith(stem) || kt.startsWith(lt.slice(0, 4)))) {
            best = Math.max(best, 45);
          }
        }
      }
      return best;
    }

    function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string) {
      if (el instanceof HTMLSelectElement) {
        const target = val.toLowerCase();
        const opt = Array.from(el.options).find(
          o => o.value.toLowerCase() === target || o.text.toLowerCase().includes(target)
        );
        if (opt) el.value = opt.value;
      } else {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        if (setter) setter.call(el, val);
        else el.value = val;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function fillOrder(order: Record<string, any>): number {
      const normalizedOrder: Record<string, string> = {};
      for (const [rawKey, rawVal] of Object.entries(order || {})) {
        if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') continue;
        const k = normalizeText(rawKey);
        let bestKey = '';
        let bestScore = 0;
        for (const [canonicalKey, keywords] of Object.entries(SYNONYMS)) {
          const s = scoreMatch(k, keywords);
          if (s > bestScore) {
            bestScore = s;
            bestKey = canonicalKey;
          }
        }
        if (bestKey && bestScore >= 45 && !normalizedOrder[bestKey]) {
          normalizedOrder[bestKey] = String(rawVal).trim();
        }
      }

      const fields = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
        'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, select'
      ));

      let filled = 0;
      for (const el of fields) {
        const label = getFieldLabel(el);
        if (!label) continue;

        let bestKey = '';
        let bestScore = 0;
        for (const [canonicalKey, keywords] of Object.entries(SYNONYMS)) {
          if (!normalizedOrder[canonicalKey]) continue;
          const s = scoreMatch(label, keywords);
          if (s > bestScore) {
            bestScore = s;
            bestKey = canonicalKey;
          }
        }

        if (bestKey && bestScore >= 45) {
          setNativeValue(el, normalizedOrder[bestKey]);
          filled++;
        }
      }
      return filled;
    }

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg?.type === 'FILL_ORDER' || msg?.order || msg?.data) {
        const orderObj = msg.order || msg.data || msg;
        const count = fillOrder(orderObj);
        sendResponse({ success: true, filledCount: count });
      }
      return true;
    });
  },
});
