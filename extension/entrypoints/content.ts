import { defineContentScript } from 'wxt/sandbox';
import { COMMON_FIELD_ALIASES } from '../utils/mapper';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    console.log('DropFill E-Commerce Seller content script loaded.');

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.action === 'SCAN_FORM') {
        const fields = scanPageFields();
        sendResponse({ success: true, fields });
      } else if (message.action === 'FILL_ROW') {
        const result = fillFormRow(message.row, message.mapping, message.defaults);
        sendResponse(result);
      }
      return true;
    });
  },
});

export interface FormFieldInfo {
  id: string;
  name: string;
  placeholder: string;
  label: string;
  type: string;
  tagName: string;
}

export function getFieldContextText(el: HTMLElement): string {
  const inputEl = el as HTMLInputElement;
  const parts: string[] = [
    el.id || '',
    inputEl.name || '',
    ('placeholder' in inputEl ? (inputEl as HTMLInputElement | HTMLTextAreaElement).placeholder : '') || '',
    el.getAttribute('aria-label') || '',
    el.getAttribute('title') || '',
    el.getAttribute('data-testid') || '',
    el.getAttribute('value') || '',
  ];

  if (el.id) {
    const labelEl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (labelEl) parts.push(labelEl.textContent || '');
  }

  const parentLabel = el.closest('label');
  if (parentLabel) parts.push(parentLabel.textContent || '');

  const wrapper = el.closest('div, td, li, fieldset, tr, span');
  if (wrapper) {
    const nearbyLabel = wrapper.querySelector('label, span, p, div, th, legend');
    if (nearbyLabel && nearbyLabel !== el && (nearbyLabel.textContent || '').length < 80) {
      parts.push(nearbyLabel.textContent || '');
    }
  }

  return parts.join(' ').toLowerCase().replace(/[_-]+/g, ' ');
}

export function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  const prototype = Object.getPrototypeOf(element);
  const valueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set ||
                      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;

  if (valueSetter) {
    valueSetter.call(element, value);
  } else {
    element.value = value;
  }

  const tracker = (element as any)._valueTracker;
  if (tracker) {
    tracker.setValue(value);
  }
}

export function cleanValueForField(category: string, rawValue: string, inputEl: HTMLInputElement): string {
  let val = rawValue.trim();
  if (category === 'phone') {
    const digitsOnly = val.replace(/\D/g, '');
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      val = digitsOnly.slice(2);
    } else if (inputEl.maxLength === 10 && digitsOnly.length >= 10) {
      val = digitsOnly.slice(-10);
    } else if (digitsOnly.length === 10) {
      val = digitsOnly;
    }
  } else if (category === 'pincode') {
    val = val.replace(/\D/g, '').slice(0, 6);
  }
  return val;
}

export function scanPageFields(): FormFieldInfo[] {
  const elements = document.querySelectorAll('input, select, textarea');
  const fields: FormFieldInfo[] = [];

  elements.forEach((el, index) => {
    const htmlEl = el as HTMLElement;
    const tagName = htmlEl.tagName.toLowerCase();
    const inputEl = htmlEl as HTMLInputElement;
    if (['hidden', 'submit', 'button', 'file'].includes(inputEl.type)) {
      return;
    }

    const id = htmlEl.id || 'field_' + index;
    const name = inputEl.name || '';
    const placeholder = ('placeholder' in inputEl ? (inputEl as HTMLInputElement | HTMLTextAreaElement).placeholder : '') || '';
    const type = inputEl.type || tagName;
    const label = getFieldContextText(htmlEl).slice(0, 60);

    fields.push({ id, name, placeholder, label, type, tagName });
  });

  return fields;
}

export function fillFormRow(
  row: { [key: string]: string },
  mapping: { [orderField: string]: string },
  defaults?: { defaultWeight?: string; defaultLength?: string; defaultBreadth?: string; defaultHeight?: string; defaultPaymentMode?: string }
): { filledCount: number; errors: string[] } {
  let filledCount = 0;
  const errors: string[] = [];

  // Merge row with defaults if fields are missing
  const augmentedRow = { ...row };
  if (defaults) {
    if (!augmentedRow.weight && defaults.defaultWeight) augmentedRow.weight = defaults.defaultWeight;
    if (!augmentedRow.paymentMode && defaults.defaultPaymentMode) augmentedRow.paymentMode = defaults.defaultPaymentMode;
    if (!augmentedRow.length && defaults.defaultLength) augmentedRow.length = defaults.defaultLength;
    if (!augmentedRow.breadth && defaults.defaultBreadth) augmentedRow.breadth = defaults.defaultBreadth;
    if (!augmentedRow.height && defaults.defaultHeight) augmentedRow.height = defaults.defaultHeight;
  }

  const elements = document.querySelectorAll('input, select, textarea');

  elements.forEach((el) => {
    const htmlEl = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (['hidden', 'submit', 'button', 'file'].includes(htmlEl.type)) return;
    if (htmlEl.disabled || ('readOnly' in htmlEl && htmlEl.readOnly)) return;

    const contextText = getFieldContextText(htmlEl);
    let valueToFill = '';
    let matchedCategory = '';

    // Handle Radio buttons / Select options for Payment Mode (COD / Prepaid)
    if (htmlEl.type === 'radio') {
      const radioEl = htmlEl as HTMLInputElement;
      const radioVal = (radioEl.value + ' ' + radioEl.name + ' ' + contextText).toLowerCase();
      const targetMode = (augmentedRow.paymentMode || defaults?.defaultPaymentMode || 'COD').toLowerCase();

      if (radioVal.includes(targetMode) || (targetMode === 'cod' && (radioVal.includes('cod') || radioVal.includes('cash on delivery'))) || (targetMode === 'prepaid' && (radioVal.includes('prepaid') || radioVal.includes('online')))) {
        try {
          radioEl.click();
          radioEl.checked = true;
          radioEl.dispatchEvent(new Event('change', { bubbles: true }));
          radioEl.dispatchEvent(new Event('input', { bubbles: true }));
          filledCount++;
          return;
        } catch (e) {}
      }
    }

    for (const [orderHeader, category] of Object.entries(mapping)) {
      const val = augmentedRow[orderHeader] || (category === 'weight' ? augmentedRow['weight'] : '') || (category === 'paymentMode' ? augmentedRow['paymentMode'] : '');
      if (!val || !String(val).trim()) continue;

      const cleanCat = category.toLowerCase().trim();
      const cleanHeader = orderHeader.toLowerCase().trim();
      const aliases = COMMON_FIELD_ALIASES[cleanCat] || [cleanCat];
      const keywords = [cleanCat, cleanHeader, ...aliases];

      const isMatch = keywords.some((kw) => kw && contextText.includes(kw));
      if (isMatch) {
        matchedCategory = cleanCat;
        valueToFill = cleanValueForField(cleanCat, String(val), htmlEl as HTMLInputElement);
        break;
      }
    }

    if (valueToFill !== '') {
      try {
        htmlEl.focus();

        if (htmlEl.tagName.toLowerCase() === 'select') {
          const selectEl = htmlEl as HTMLSelectElement;
          let matched = false;
          for (let i = 0; i < selectEl.options.length; i++) {
            const opt = selectEl.options[i];
            if (
              opt.text.toLowerCase().includes(valueToFill.toLowerCase()) ||
              opt.value.toLowerCase() === valueToFill.toLowerCase()
            ) {
              selectEl.selectedIndex = i;
              matched = true;
              break;
            }
          }
          if (!matched) setNativeValue(selectEl, valueToFill);
        } else {
          setNativeValue(htmlEl, valueToFill);
        }

        htmlEl.dispatchEvent(new Event('input', { bubbles: true }));
        htmlEl.dispatchEvent(new Event('change', { bubbles: true }));
        htmlEl.dispatchEvent(new Event('blur', { bubbles: true }));
        htmlEl.blur();

        const origBorder = htmlEl.style.border;
        const origBg = htmlEl.style.backgroundColor;
        htmlEl.style.border = '2px solid #10b981';
        htmlEl.style.backgroundColor = '#ecfdf5';
        setTimeout(() => {
          htmlEl.style.border = origBorder;
          htmlEl.style.backgroundColor = origBg;
        }, 2000);

        filledCount++;
      } catch (err: any) {
        errors.push(`Failed to fill (${matchedCategory}): ${err.message}`);
      }
    }
  });

  return { filledCount, errors };
}
