export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    const SYNONYMS: Record<string, string[]> = {
      orderId: ['order id', 'orderid', 'order_id', 'order no', 'order number', 'awb', 'tracking', 'reference', 'ref'],
      customerName: ['customer name', 'customername', 'customer_name', 'consignee', 'receiver', 'recipient', 'buyer', 'client', 'full name', 'name'],
      phone: ['phone', 'mobile', 'tel', 'telephone', 'contact', 'whatsapp', 'cell', 'number'],
      address: ['address', 'shipping address', 'delivery address', 'street', 'locality', 'addr', 'house', 'flat', 'area', 'location'],
      pincode: ['pincode', 'pin code', 'pin', 'zip', 'zipcode', 'postal', 'postcode', 'post', 'code'],
      city: ['city', 'town', 'district'],
      state: ['state', 'province', 'region'],
      sku: ['sku', 'product sku', 'product', 'item', 'article', 'model'],
      quantity: ['quantity', 'qty', 'units', 'count', 'pcs'],
    };

    function getFieldLabel(el: HTMLElement): string {
      const parts: string[] = [];
      for (const attr of ['name', 'id', 'placeholder', 'aria-label', 'title']) {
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
      return parts.join(' ').toLowerCase().replace(/[_:\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string) {
      const proto = el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : el instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) setter.call(el, val);
      else el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function fillOrder(order: Record<string, any>): number {
      const normalizedOrder: Record<string, string> = {};
      for (const [rawKey, rawVal] of Object.entries(order || {})) {
        if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') continue;
        const k = rawKey.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (k.includes('order') || k === 'id' || k.includes('awb')) normalizedOrder.orderId = String(rawVal).trim();
        else if (k.includes('name') || k.includes('consignee') || k.includes('receiver') || k.includes('buyer') || k.includes('customer')) normalizedOrder.customerName = String(rawVal).trim();
        else if (k.includes('phone') || k.includes('mobile') || k.includes('tel') || k.includes('contact')) normalizedOrder.phone = String(rawVal).trim();
        else if (k.includes('address') || k.includes('street') || k.includes('locality')) normalizedOrder.address = String(rawVal).trim();
        else if (k.includes('pin') || k.includes('zip') || k.includes('postal') || k.includes('post') || k === 'code') normalizedOrder.pincode = String(rawVal).trim();
        else if (k.includes('city') || k.includes('district')) normalizedOrder.city = String(rawVal).trim();
        else if (k.includes('state')) normalizedOrder.state = String(rawVal).trim();
        else if (k.includes('sku') || k.includes('product') || k.includes('item')) normalizedOrder.sku = String(rawVal).trim();
        else if (k.includes('qty') || k.includes('quantity') || k.includes('pcs')) normalizedOrder.quantity = String(rawVal).trim();
      }

      const fields = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
        'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea, select'
      ));

      let filled = 0;
      for (const el of fields) {
        const label = getFieldLabel(el);
        if (!label) continue;

        for (const [canonicalKey, keywords] of Object.entries(SYNONYMS)) {
          const val = normalizedOrder[canonicalKey];
          if (!val) continue;
          if (keywords.some((kw) => label.includes(kw))) {
            setNativeValue(el, val);
            filled++;
            break;
          }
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
