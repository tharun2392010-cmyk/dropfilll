export interface FieldMapping {
  [orderField: string]: string;
}

export const COMMON_FIELD_ALIASES: { [key: string]: string[] } = {
  orderId: ['order', 'order id', 'order_id', 'order number', 'invoice', 'id', 'ord', 'name'],
  customerName: ['name', 'consignee', 'receiver', 'buyer', 'customer', 'client', 'full name', 'contact person', 'customer name', 'consignee/buyer/receiver/customer name', 'shipping name', 'billing name'],
  email: ['email', 'mail', 'e-mail'],
  phone: ['phone', 'mobile', 'tel', 'telephone', 'cell', 'contact', 'whatsapp', 'number', 'mobile/tel/phone', 'shipping phone', 'billing phone'],
  sku: ['sku', 'product', 'item', 'code', 'article', 'catalog', 'description', 'sku/item/product', 'lineitem sku'],
  productName: ['productname', 'product name', 'item name', 'product', 'title', 'goods', 'lineitem name', 'item'],
  quantity: ['qty', 'quantity', 'count', 'units', 'pcs', 'pieces', 'qty/quantity', 'lineitem quantity'],
  price: ['price', 'amount', 'cost', 'total', 'unit price', 'cod', 'value', 'codamount', 'cod amount', 'price/cod amount', 'lineitem price'],
  paymentMode: ['paymentmode', 'payment mode', 'payment', 'mode', 'cod/prepaid', 'cod prepaid', 'prepaid/cod', 'cod', 'prepaid', 'payment method'],
  address: ['address', 'street', 'locality', 'area', 'house', 'building', 'flat', 'landmark', 'addr', 'line 1', 'line1', 'shipping address', 'location', 'street/locality/address', 'shipping address1', 'address1', 'billing address'],
  city: ['city', 'district', 'town', 'taluk', 'municipality', 'city/district', 'shipping city'],
  state: ['state', 'province', 'region', 'territory', 'state/province', 'shipping province', 'shipping province name'],
  pincode: ['pin', 'pincode', 'pin code', 'zip', 'zipcode', 'postal', 'postcode', 'post', 'code', 'pin/zip/postal/code', 'shipping zip'],
  weight: ['weight', 'wt', 'kg', 'gms', 'grams'],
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
