export interface FieldMapping {
  [orderField: string]: string;
}

export const COMMON_FIELD_ALIASES: { [key: string]: string[] } = {
  orderId: ['order id', 'orderid', 'order no', 'order number', 'awb', 'waybill', 'tracking', 'docket', 'shipment id', 'invoice no', 'invoice', 'ref no', 'reference', 'ord'],
  customerName: ['customer name', 'consignee name', 'consignee', 'receiver name', 'receiver', 'recipient', 'buyer name', 'buyer', 'customer', 'client', 'full name', 'contact person', 'shipping name', 'billing name', 'drop name', 'name'],
  email: ['email', 'email id', 'e-mail', 'mail', 'customer email'],
  phone: ['phone', 'phone no', 'mobile', 'mobile no', 'mob', 'tel', 'telephone', 'cell', 'contact', 'contact no', 'whatsapp', 'whatsapp no', 'ph no', 'shipping phone', 'billing phone'],
  altPhone: ['alt phone', 'alternate phone', 'alternate mobile', 'secondary phone', 'phone 2', 'mobile 2', 'alt no'],
  address: ['address line 1', 'address 1', 'address1', 'street address', 'shipping address', 'delivery address', 'drop address', 'billing address', 'house', 'flat', 'building', 'street', 'addr', 'address'],
  address2: ['address line 2', 'address 2', 'address2', 'locality', 'area', 'colony', 'sector', 'phase', 'suburb', 'apt', 'apartment', 'suite'],
  landmark: ['landmark', 'near', 'nearby', 'opposite', 'opp'],
  city: ['city', 'district', 'town', 'taluk', 'municipality', 'village', 'shipping city'],
  state: ['state', 'state ut', 'province', 'region', 'territory', 'shipping province'],
  pincode: ['pincode', 'pin code', 'pin', 'zip', 'zipcode', 'zip code', 'postal', 'postal code', 'postcode', 'post code', 'shipping zip'],
  sku: ['sku', 'product sku', 'item code', 'product code', 'article', 'article code', 'catalog', 'hsn', 'lineitem sku'],
  productName: ['product name', 'item name', 'product', 'item', 'title', 'goods', 'description', 'contents', 'package contents', 'lineitem name'],
  quantity: ['qty', 'quantity', 'count', 'units', 'pcs', 'pieces', 'nos', 'lineitem quantity'],
  price: ['price', 'amount', 'invoice value', 'declared value', 'order value', 'total', 'unit price', 'cod amount', 'codamount', 'collectable amount', 'lineitem price'],
  paymentMode: ['payment mode', 'payment method', 'payment type', 'payment', 'mode', 'cod prepaid', 'prepaid cod', 'transaction type'],
  weight: ['weight', 'wt', 'dead weight', 'package weight', 'kg', 'gms', 'grams'],
  length: ['length', 'len', 'pkg length'],
  breadth: ['breadth', 'width', 'wid', 'pkg breadth'],
  height: ['height', 'hgt', 'pkg height'],
  notes: ['notes', 'comment', 'instructions', 'delivery instructions', 'remarks', 'memo']
};

export function autoDetectMapping(headers: string[]): FieldMapping {
  const mapping: FieldMapping = {};
  headers.forEach(header => {
    const cleanHeader = header.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const compactHeader = cleanHeader.replace(/\s+/g, '');
    let bestKey = '';
    let bestScore = 0;

    for (const [key, aliases] of Object.entries(COMMON_FIELD_ALIASES)) {
      for (const alias of aliases) {
        const compactAlias = alias.replace(/\s+/g, '');
        let score = 0;
        if (cleanHeader === alias || compactHeader === compactAlias) {
          score = 100;
        } else if (cleanHeader.includes(alias) && alias.length >= 4) {
          score = 70 + alias.length;
        } else if (alias.includes(cleanHeader) && cleanHeader.length >= 4) {
          score = 55;
        }
        if (score > bestScore) {
          bestScore = score;
          bestKey = key;
        }
      }
    }
    if (bestKey && bestScore >= 55) {
      mapping[header] = bestKey;
    }
  });
  return mapping;
}
