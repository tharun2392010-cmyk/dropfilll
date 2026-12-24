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

    document.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (!target || !('value' in target) || target.dataset.dfFilled === '1' || isIgnoredElement(target)) return;
      const rawVal = String(target.value || '').trim();
      const typed = rawVal.toLowerCase();
      if (typed.length < 2) return;
      const sig = getFieldLabel(target);
      if (!sig) return;
      let matchedOrderKey = '';
      for (const [ck, ov] of Object.entries(lastActiveOrder)) {
        if (ov && ov.toLowerCase() === typed) { matchedOrderKey = ck; break; }
      }
      if (matchedOrderKey) {
        learnedMap[sig] = matchedOrderKey;
        chrome.storage?.local?.set({ [hostKey]: learnedMap });
        showToast(`XFILL // MAPPED "${sig.slice(0, 18)}" → ${matchedOrderKey}`);
      } else if (Object.keys(lastActiveOrder).length > 0) {
        learnedValues[sig] = rawVal;
        chrome.storage?.local?.set({ [valKey]: learnedValues });
        showToast(`XFILL // LOCKED DEFAULT "${rawVal.slice(0, 16)}"`);
      }
    }, true);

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

    // Draggable Floating XFill Panel (Flagship Smoked Glass + Magnetic Snap-Back)
    function openFloatingXFill() {
      const existing = document.getElementById("xfill-floating-panel");
      if (existing) { existing.remove(); return; }

      const panel = document.createElement("div");
      panel.id = "xfill-floating-panel";
      panel.setAttribute("data-xfill-ignore", "true");
      Object.assign(panel.style, {
        position: "fixed",
        top: "24px",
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

      header.appendChild(titleWrap);
      header.appendChild(closeBtn);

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

      parseBtn.onclick = () => {
        status.style.color = "#cbd5e1";
        status.textContent = "PARSING...";
        chrome.runtime.sendMessage({ action: "FLOAT_PARSE_ONLY", rawText: ta.value }, (resp) => {
          status.style.color = resp?.ok ? "#86efac" : "#fca5a5";
          status.textContent = resp?.message || "Parsed.";
        });
      };

      fillBtn.onclick = () => {
        status.style.color = "#cbd5e1";
        status.textContent = "FILLING...";
        chrome.runtime.sendMessage({ action: "FLOAT_FILL_ONLY", rawText: ta.value }, (resp) => {
          status.style.color = resp?.filledCount > 0 ? "#86efac" : "#fca5a5";
          status.textContent = resp?.message || (resp?.filledCount > 0 ? `Filled ${resp.filledCount} fields.` : "No matching fields.");
        });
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

      const homeLeft = Math.max(0, window.innerWidth - 352 - 24);
      const homeTop = 24;
      let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
      header.addEventListener("mousedown", (e) => {
        if (e.target === closeBtn) return;
        dragging = true;
        panel.style.transition = "none";
        header.style.cursor = "grabbing";
        const rect = panel.getBoundingClientRect();
        origLeft = rect.left;
        origTop = rect.top;
        startX = e.clientX;
        startY = e.clientY;
        panel.style.right = "auto";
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
        const curLeft = parseFloat(panel.style.left || String(homeLeft));
        const curTop = parseFloat(panel.style.top || String(homeTop));
        const snapLeft = Math.max(12, window.innerWidth - 352 - 24);
        if (Math.hypot(curLeft - snapLeft, curTop - 24) <= 95) {
          panel.style.transition = "left 0.26s cubic-bezier(0.2, 0.85, 0.25, 1), top 0.26s cubic-bezier(0.2, 0.85, 0.25, 1)";
          panel.style.left = snapLeft + "px";
          panel.style.top = "24px";
        }
      });
    }

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg.action === "TOGGLE_FLOAT") {
        openFloatingXFill();
        sendResponse({ ok: true });
        return true;
      }
      if (msg?.action === 'UNDO_FILL') sendResponse({ success: true, restoredCount: undoLastFill() });
      else if (msg?.action === 'FILL_ROW' || msg?.type === 'FILL_ORDER' || msg?.row || msg?.order || msg?.data) {
        sendResponse({ success: true, filledCount: fillOrder(msg.row || msg.order || msg.data || msg, msg.defaults) });
      }
      return true;
    });
  },
});
