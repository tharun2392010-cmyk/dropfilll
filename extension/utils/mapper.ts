export interface FieldMapping {
  [orderField: string]: string;
}

export const COMMON_FIELD_ALIASES: { [key: string]: string[] } = {
  orderId: ['order', 'order id', 'order_id', 'order number', 'invoice', 'id'],
  customerName: ['name', 'customer', 'client', 'buyer', 'customer name', 'full name'],
  email: ['email', 'mail', 'e-mail'],
  phone: ['phone', 'telephone', 'mobile', 'cell', 'contact'],
  sku: ['sku', 'item', 'product', 'code', 'item code', 'part number'],
  quantity: ['qty', 'quantity', 'amount', 'count'],
  price: ['price', 'amount', 'cost', 'total', 'unit price'],
  address: ['address', 'street', 'shipping address', 'addr', 'location'],
  city: ['city', 'town'],
  state: ['state', 'province', 'region'],
  zip: ['zip', 'postal', 'zip code', 'postal code'],
  notes: ['notes', 'comment', 'instructions', 'memo']
};

export function autoDetectMapping(headers: string[]): FieldMapping {
  const mapping: FieldMapping = {};
  headers.forEach(header => {
    const cleanHeader = header.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const [key, aliases] of Object.entries(COMMON_FIELD_ALIASES)) {
      if (aliases.some(alias => cleanHeader.includes(alias.replace(/[^a-z0-9]/g, '')))) {
        mapping[header] = key;
        break;
      }
    }
  });
  return mapping;
}
