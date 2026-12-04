import { defineContentScript } from 'wxt/sandbox';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    console.log('SheetToPortal Sync content script loaded.');

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === 'SCAN_FORM') {
        const fields = scanPageFields();
        sendResponse({ success: true, fields });
      } else if (message.action === 'FILL_ROW') {
        const result = fillFormRow(message.row, message.mapping);
        sendResponse(result);
      }
      return true;
    });
  },
});

interface FormFieldInfo {
  id: string;
  name: string;
  placeholder: string;
  label: string;
  type: string;
  tagName: string;
}

function scanPageFields(): FormFieldInfo[] {
  const elements = document.querySelectorAll('input, select, textarea');
  const fields: FormFieldInfo[] = [];

  elements.forEach((el, index) => {
    const htmlEl = el as HTMLElement;
    const tagName = htmlEl.tagName.toLowerCase();
    const inputEl = htmlEl as HTMLInputElement;
    if (inputEl.type === 'hidden' || inputEl.type === 'submit' || inputEl.type === 'button') {
      return;
    }

    const id = htmlEl.id || ('field_' + index);
    const name = inputEl.name || '';
    const placeholder = ('placeholder' in inputEl ? (inputEl as HTMLInputElement | HTMLTextAreaElement).placeholder : '') || '';
    const type = inputEl.type || tagName;

    let label = '';
    if (htmlEl.id) {
      const labelEl = document.querySelector('label[for="' + htmlEl.id + '"]');
      if (labelEl) {
        label = (labelEl.textContent || '').trim();
      }
    }
    if (!label) {
      const parentLabel = htmlEl.closest('label');
      if (parentLabel) {
        label = (parentLabel.textContent || '').trim();
      }
    }
    if (!label) {
      label = htmlEl.getAttribute('aria-label') || htmlEl.getAttribute('title') || '';
    }

    fields.push({ id, name, placeholder, label, type, tagName });
  });

  return fields;
}

function fillFormRow(row: { [key: string]: string }, mapping: { [orderField: string]: string }): { filledCount: number; errors: string[] } {
  let filledCount = 0;
  const errors: string[] = [];

  const elements = document.querySelectorAll('input, select, textarea');

  elements.forEach((el) => {
    const htmlEl = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (htmlEl.type === 'hidden' || htmlEl.type === 'submit' || htmlEl.type === 'button') return;

    const id = (htmlEl.id || '').toLowerCase();
    const name = (htmlEl.name || '').toLowerCase();
    const placeholder = ('placeholder' in htmlEl ? (htmlEl as HTMLInputElement | HTMLTextAreaElement).placeholder : '').toLowerCase();
    
    let label = '';
    if (htmlEl.id) {
      const labelEl = document.querySelector('label[for="' + htmlEl.id + '"]');
      if (labelEl) label = (labelEl.textContent || '').toLowerCase();
    }
    if (!label) {
      const parentLabel = htmlEl.closest('label');
      if (parentLabel) label = (parentLabel.textContent || '').toLowerCase();
    }
    if (!label) {
      label = (htmlEl.getAttribute('aria-label') || '').toLowerCase();
    }

    let valueToFill = '';
    for (const [orderHeader, category] of Object.entries(mapping)) {
      const val = row[orderHeader];
      if (!val) continue;

      const cleanCat = category.toLowerCase();
      const cleanHeader = orderHeader.toLowerCase();

      if (
        id.includes(cleanCat) || name.includes(cleanCat) || placeholder.includes(cleanCat) || label.includes(cleanCat) ||
        id.includes(cleanHeader) || name.includes(cleanHeader) || placeholder.includes(cleanHeader) || label.includes(cleanHeader)
      ) {
        valueToFill = val;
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
            if (opt.text.toLowerCase().includes(valueToFill.toLowerCase()) || opt.value.toLowerCase() === valueToFill.toLowerCase()) {
              selectEl.selectedIndex = i;
              matched = true;
              break;
            }
          }
          if (!matched) {
            selectEl.value = valueToFill;
          }
        } else {
          htmlEl.value = valueToFill;
        }

        htmlEl.dispatchEvent(new Event('input', { bubbles: true }));
        htmlEl.dispatchEvent(new Event('change', { bubbles: true }));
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
        errors.push('Failed to fill field: ' + err.message);
      }
    }
  });

  return { filledCount, errors };
}
