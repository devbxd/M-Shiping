import { cjGet, cjPost } from "./cj";
import type { Order, OrderItem } from "./types";

// Automatic ordering at CJdropshipping (API v2).
// Docs: developers.cjdropshipping.com/en/api/api2/api/shopping.html and logistic.html

const FROM = "CN";
const TO = "LB";

type Freight = { logisticName: string; logisticPrice: number; logisticAging?: string; totalPostageFee?: number };

export async function walletBalance() {
  const d = await cjGet<{ amount: number }>("/shopping/pay/getBalance");
  return Number(d?.amount ?? 0);
}

// Every line needs a CJ variant id. Older catalogue items only have the product id:
// look it up, and accept it only when the product has a single variant.
export async function resolveVid(item: OrderItem, supplierId?: string) {
  if (item.vid) return item.vid;
  if (!supplierId) throw new Error(`No CJ product id for "${item.title}"`);
  const d = await cjGet<{ variants?: { vid: string }[] }>("/product/query", { pid: supplierId });
  const vids = (d?.variants ?? []).map((v) => v.vid);
  if (vids.length === 1) return vids[0];
  throw new Error(`"${item.title}" has ${vids.length} variants on CJ but none was chosen`);
}

// Shipping options from China to Lebanon for these variants, cheapest first.
export async function freightOptions(lines: { vid: string; quantity: number }[]) {
  const d = await cjPost<Freight[]>("/logistic/freightCalculate", {
    startCountryCode: FROM,
    endCountryCode: TO,
    products: lines,
  });
  return (d ?? [])
    .map((f) => ({ ...f, price: Number(f.totalPostageFee ?? f.logisticPrice) }))
    .filter((f) => f.price > 0)
    .sort((a, b) => a.price - b.price);
}

export type CJOrderResult = {
  cjOrderId: string;
  logisticName: string;
  shipping: number;
  orderAmount?: number;
  status?: string;
};

// Creates the order at CJ and pays it from the CJ wallet in the same call (payType 2).
export async function createCJOrder(order: Order, lines: { vid: string; quantity: number }[], opts: { sandbox?: boolean } = {}) {
  const options = await freightOptions(lines);
  if (!options.length) throw new Error("CJ has no shipping method to Lebanon for these items");
  const ship = options[0];

  const body = {
    orderNumber: order.id,
    shippingCountryCode: TO,
    shippingCountry: "Lebanon",
    shippingProvince: order.customer.city,
    shippingCity: order.customer.city.split("—").pop()!.trim(),
    shippingAddress: order.customer.address,
    shippingCustomerName: order.customer.name,
    shippingPhone: order.customer.phone.replace(/[^\d+]/g, ""),
    email: order.customer.email,
    remark: order.customer.notes,
    logisticName: ship.logisticName,
    fromCountryCode: FROM,
    payType: 2, // pay from the CJ balance right away
    isSandbox: opts.sandbox ? 1 : 0,
    products: lines.map((l, i) => ({ ...l, storeLineItemId: `${order.id}-${i + 1}` })),
  };
  const d = await cjPost<{
    orderId: string;
    orderAmount?: string | number;
    orderStatus?: string;
    interceptOrderReasons?: { code: number; message: string }[];
  }>("/shopping/order/createOrderV2", body);

  const blocked = (d?.interceptOrderReasons ?? []).filter((r) => r?.message);
  if (blocked.length) throw new Error("CJ blocked the order: " + blocked.map((r) => r.message).join("; "));
  if (!d?.orderId) throw new Error("CJ did not return an order id");

  return {
    cjOrderId: String(d.orderId),
    logisticName: ship.logisticName,
    shipping: ship.price,
    orderAmount: d.orderAmount ? Number(d.orderAmount) : undefined,
    status: d.orderStatus,
  } satisfies CJOrderResult;
}

export async function cjOrderDetail(cjOrderId: string) {
  return cjGet<{
    orderStatus?: string;
    trackNumber?: string;
    trackingUrl?: string;
    logisticName?: string;
    orderAmount?: number;
  }>("/shopping/order/getOrderDetail", { orderId: cjOrderId });
}
