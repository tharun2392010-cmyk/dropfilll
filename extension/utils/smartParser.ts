import { parseClipboardData, OrderRow } from './parser';

export async function parseAnyClipboardData(text: string): Promise<{ headers: string[]; rows: OrderRow[] }> {
  if (!text || !text.trim()) {
    return { headers: [], rows: [] };
  }

  const trimmed = text.trim();

  // 0. Check if single-row Tab-Separated spreadsheet copy without headers
  if (lines.length === 1 && lines[0].includes('\t')) {
    const cols = lines[0].split('\t').map(c => c.trim());
    if (cols.length >= 3) {
      const row: OrderRow = {
        orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
        customerName: cols[0] || '',
        phone: (cols.find(c => /\+?\d[\d\s\-]{8,12}\d/.test(c)) || '').replace(/\D/g, '').slice(-10),
        email: cols.find(c => /@[\w.-]+\.\w+/.test(c)) || '',
        address: cols[2] || '',
        city: cols[4] || '',
        state: cols[5] || '',
        pincode: cols.find(c => /^\d{5,6}$/.test(c)) || '',
        sku: cols.find(c => /^(SKU-|ITEM-|[A-Z0-9]+-[A-Z0-9-]+)/i.test(c)) || cols[6] || 'SKU-DEFAULT',
        productName: cols[6] || '',
        quantity: cols.find(c => /^\d{1,3}$/.test(c) && c.length <= 3) || '1',
        price: '',
        codAmount: '',
        paymentMode: trimmed.toLowerCase().includes('prepaid') ? 'Prepaid' : 'COD',
        weight: '0.5',
        notes: ''
      };
      return { headers: Object.keys(row), rows: [row] };
    }
  }

  // 1. Check if tabular (CSV or TSV with header row, e.g. Shopify, WooCommerce, Google Sheets)
  const lines = trimmed.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length > 1) {
    const firstLine = lines[0];
    const hasDelimiter = firstLine.includes('\t') || firstLine.includes(',');
    if (hasDelimiter) {
      const parsed = parseClipboardData(trimmed);
      if (parsed.rows.length > 0 && parsed.headers.length > 1) {
        // Normalize rows to ensure all standard e-commerce fields exist
        const normalizedRows: OrderRow[] = parsed.rows.map(row => {
          const lowerRow: OrderRow = {};
          for (const [k, v] of Object.entries(row)) {
            lowerRow[k.toLowerCase().trim().replace(/[^a-z0-9]/g, '')] = v;
          }

          return {
            orderId: row.orderId || row['order id'] || row['order_id'] || lowerRow['order'] || lowerRow['name'] || ('ORD-' + Math.floor(1000 + Math.random() * 9000)),
            customerName: row.customerName || row['customer name'] || row['consignee'] || row['buyer'] || row['receiver'] || row['name'] || lowerRow['shippingname'] || lowerRow['billingname'] || '',
            phone: row.phone || row['phone'] || row['mobile'] || row['tel'] || row['whatsapp'] || lowerRow['shippingphone'] || lowerRow['billingphone'] || '',
            email: row.email || lowerRow['email'] || '',
            address: row.address || row['address'] || row['street'] || lowerRow['shippingaddress1'] || lowerRow['address1'] || '',
            city: row.city || row['city'] || lowerRow['shippingcity'] || '',
            state: row.state || row['state'] || lowerRow['shippingprovince'] || '',
            pincode: row.pincode || row['pincode'] || row['pin'] || row['zip'] || row['postal'] || lowerRow['shippingzip'] || '',
            sku: row.sku || row['sku'] || lowerRow['lineitemsku'] || '',
            productName: row.productName || row['product name'] || row['product'] || lowerRow['lineitemname'] || '',
            quantity: row.quantity || row['quantity'] || row['qty'] || lowerRow['lineitemquantity'] || '1',
            price: row.price || row['price'] || row['amount'] || row['codamount'] || lowerRow['lineitemprice'] || '',
            codAmount: row.codAmount || row['cod amount'] || row['cod'] || row['price'] || '',
            paymentMode: row.paymentMode || row['payment mode'] || row['payment'] || (text.toLowerCase().includes('prepaid') ? 'Prepaid' : 'COD'),
            weight: row.weight || row['weight'] || '0.5',
            notes: row.notes || row['notes'] || ''
          };
        });

        const headers = ['orderId', 'customerName', 'phone', 'email', 'address', 'city', 'state', 'pincode', 'sku', 'productName', 'quantity', 'price', 'codAmount', 'paymentMode', 'weight', 'notes'];
        return { headers, rows: normalizedRows };
      }
    }
  }

  // 2. Try optional Chrome built-in window.ai / self.ai LanguageModel if available
  try {
    const aiObj = (typeof window !== 'undefined' ? (window as any).ai : undefined) || (typeof self !== 'undefined' ? (self as any).ai : undefined);
    if (aiObj && typeof aiObj.languageModel?.create === 'function') {
      const session = await aiObj.languageModel.create();
      const prompt = `Extract e-commerce order details (dropshipping/WhatsApp/DM orders) from the following text into a JSON array of objects with keys: orderId, customerName, phone, email, address, city, state, pincode, sku, productName, quantity, price, codAmount, paymentMode (values 'COD' or 'Prepaid'), weight, notes. If a field is missing, omit or leave empty string. Text: "${trimmed}". Return ONLY valid JSON array.`;
      const aiResponse = await session.prompt(prompt);
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
      if (jsonMatch) {
        const extracted = JSON.parse(jsonMatch[0]);
        const items = Array.isArray(extracted) ? extracted : [extracted];
        const rows: OrderRow[] = items.map(item => ({
          orderId: String(item.orderId || item.order_id || 'ORD-' + Math.floor(1000 + Math.random() * 9000)),
          customerName: String(item.customerName || item.name || item.customer || item.consignee || ''),
          phone: String(item.phone || item.mobile || item.contact || item.whatsapp || ''),
          email: String(item.email || ''),
          address: String(item.address || item.street || item.location || ''),
          city: String(item.city || ''),
          state: String(item.state || ''),
          pincode: String(item.pincode || item.pin || item.zip || item.postal || ''),
          sku: String(item.sku || item.product || ''),
          productName: String(item.productName || item.product || item.item || ''),
          quantity: String(item.quantity || item.qty || '1'),
          price: String(item.price || item.amount || ''),
          codAmount: String(item.codAmount || item.cod || item.price || ''),
          paymentMode: String(item.paymentMode || (String(item.payment || '').toLowerCase().includes('prepaid') ? 'Prepaid' : 'COD')),
          weight: String(item.weight || '0.5'),
          notes: String(item.notes || '')
        })).filter(r => Object.values(r).some(v => v.trim() !== ''));

        if (rows.length > 0) {
          const headers = Object.keys(rows[0]);
          return { headers, rows };
        }
      }
    }
  } catch (err) {
    // Browser AI fallback
  }

  // 3. Robust local regex & NLP heuristics for WhatsApp, Instagram DM orders, and text blocks
  const rows = parseUnstructuredTextToRows(trimmed);
  const headers = rows.length > 0 ? Object.keys(rows[0]) : ['orderId', 'customerName', 'phone', 'email', 'address', 'city', 'state', 'pincode', 'sku', 'productName', 'quantity', 'price', 'codAmount', 'paymentMode', 'weight', 'notes'];

  return { headers, rows };
}

function parseUnstructuredTextToRows(text: string): OrderRow[] {
  const blocks = text.split(/\n\s*\n/).filter(b => b.trim().length > 0);
  const rows: OrderRow[] = [];

  for (const block of blocks.length > 0 ? blocks : [text]) {
    const row: OrderRow = {
      orderId: '',
      customerName: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      sku: '',
      productName: '',
      quantity: '1',
      price: '',
      codAmount: '',
      paymentMode: 'COD',
      weight: '0.5',
      notes: ''
    };

    // Extract Order ID
    const orderIdMatch = block.match(/(?:order\s*#?|inv(?:oice)?\s*#?|ord-|ref\s*#?)\s*([A-Za-z0-9-_]+)/i) ||
                         block.match(/\b(ORD-[A-Za-z0-9-_]+|INV-[A-Za-z0-9-_]+)\b/);
    if (orderIdMatch) {
      row.orderId = orderIdMatch[1] || orderIdMatch[0];
    } else {
      row.orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    }

    // Extract Phone
    const phoneMatch = block.match(/(?:\b(?:mob(?:ile)?|phone|tel|contact|whatsapp)[:\s]*)?(\+?\d[\d\s\-]{8,12}\d)/i) ||
                       block.match(/\b(?:\+91|91)?([6-9]\d{9})\b/);
    if (phoneMatch) {
      let p = (phoneMatch[1] || phoneMatch[0]).replace(/\D/g, '');
      if (p.length > 10 && p.startsWith('91')) p = p.slice(-10);
      row.phone = p;
    }

    // Extract Email
    const emailMatch = block.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      row.email = emailMatch[0];
    }

    // Extract Pincode (matching pin/zip/postal/post/code)
    const pinMatch = block.match(/(?:pin(?:code)?|zip(?:code)?|postal|post(?:code)?|code)[:\s]*(\d{5,6})/i) ||
                     block.match(/\b(\d{6})\b/) ||
                     block.match(/\b(\d{5})\b/);
    if (pinMatch) {
      row.pincode = pinMatch[1] || pinMatch[0];
    }

    // Extract SKU
    const skuMatch = block.match(/(?:sku|item\s*code|article)[:\s]*([A-Za-z0-9-_]+)/i) ||
                     block.match(/\b(SKU-[A-Za-z0-9-_]+|[A-Z]+-[A-Z0-9-_]+)\b/);
    if (skuMatch) {
      row.sku = skuMatch[1] || skuMatch[0];
    } else {
      row.sku = 'SKU-DEFAULT';
    }

    // Extract Product Name
    const productMatch = block.match(/(?:product|item|goods|title)[:\s]+([^\n,]+)/i);
    if (productMatch) {
      row.productName = productMatch[1].trim();
    } else {
      row.productName = 'E-Commerce Product';
    }

    // Extract Quantity
    const qtyMatch = block.match(/(\d+)\s*(?:pcs|pieces|qty|units|items|count)/i) ||
                     block.match(/(?:qty|quantity|count|pcs)[:\s]*(\d+)/i);
    if (qtyMatch) {
      row.quantity = qtyMatch[1];
    }

    // Extract Price / COD Amount
    const priceMatch = block.match(/(?:price|amount|cod|total|rs\.?|inr|\$)\s*([\d,]+(?:\.\d{1,2})?)/i) ||
                       block.match(/\b(?:rs\.?|inr|\$)\s*([\d,]+(?:\.\d{1,2})?)\b/i);
    if (priceMatch) {
      const p = priceMatch[1].replace(/,/g, '');
      row.price = p;
      row.codAmount = p;
    }

    // Extract Payment Mode ('COD' or 'Prepaid')
    const lowerBlock = block.toLowerCase();
    if (lowerBlock.includes('prepaid') || lowerBlock.includes('online paid') || lowerBlock.includes('gpay') || lowerBlock.includes('phonepe') || lowerBlock.includes('upi')) {
      row.paymentMode = 'Prepaid';
    } else {
      row.paymentMode = 'COD';
    }

    // Extract Customer Name
    const nameMatch = block.match(/(?:to|customer|buyer|consignee|name)[:\s]+([A-Za-z\s]+?)(?:,|\bmob|\bphone|\baddress|\bpin|\bpost|\bSKU|\border|$)/i);
    if (nameMatch) {
      row.customerName = nameMatch[1].trim();
    } else {
      const lines = block.split(/\r?\n/);
      for (const line of lines) {
        if (/^(?:send|deliver|to|mr\.|mrs\.|ms\.|customer)/i.test(line)) {
          const cleaned = line.replace(/^(?:send|deliver|to|mr\.|mrs\.|ms\.|customer)[:\s]+/i, '').trim();
          if (cleaned.length > 2 && cleaned.length < 50) {
            row.customerName = cleaned.split(',')[0].trim();
            break;
          }
        }
      }
      if (!row.customerName) {
        row.customerName = 'Valued Customer';
      }
    }

    // Extract Address, City, State
    const addressLines = block.split(/,|\r?\n/).map(l => l.trim()).filter(l => {
      const lower = l.toLowerCase();
      return l.length > 0 &&
             !lower.includes('order') &&
             !lower.includes('mob') &&
             !lower.includes('phone') &&
             !lower.includes('pin') &&
             !lower.includes('sku') &&
             !lower.includes('pcs');
    });

    if (addressLines.length > 0) {
      row.address = addressLines.slice(0, 3).join(', ');
      if (addressLines.length > 1) {
        row.city = addressLines[addressLines.length - 2] || '';
      }
    }

    rows.push(row);
  }

  return rows;
}
