import { getOrder, updateOrder } from "./orders";
import { getProduct } from "./products";
import { createCJOrder, resolveVid, walletBalance } from "./cj-orders";

// Sends a paid order to CJ automatically: CJ buys, packs and ships to the customer.
// Safe to call more than once: it only acts on paid orders that have not been sent yet.
export async function fulfillOrder(orderId: string, opts: { sandbox?: boolean; force?: boolean } = {}) {
  const order = await getOrder(orderId);
  if (!order) return { ok: false, error: "Order not found" };
  const sendable = order.status === "paid" || (opts.force && order.status === "supplier_error");
  if (!sendable) return { ok: false, error: `Order is "${order.status}", not ready to send` };
  if (order.supplierOrderRef && !order.supplierOrderRef.startsWith("sending:")) {
    return { ok: false, error: "Already sent to CJ" };
  }
  if (order.supplierOrderRef?.startsWith("sending:") && Date.now() - Number(order.supplierOrderRef.slice(8)) < 120_000) {
    return { ok: false, error: "Already being sent" };
  }
  await updateOrder(orderId, { supplierOrderRef: `sending:${Date.now()}` });

  try {
    if (order.items.some((i) => i.supplier !== "cj")) throw new Error("Some items are not from CJ");
    const lines = [];
    for (const item of order.items) {
      const vid = await resolveVid(item, getProduct(item.productId)?.supplierId);
      lines.push({ vid, quantity: item.qty });
    }

    const expected = order.items.reduce((s, i) => s + i.cost * i.qty, 0);
    const balance = opts.sandbox ? Infinity : await walletBalance(); // sandbox orders cost nothing
    if (balance < expected) throw new Error(`CJ wallet too low: $${balance.toFixed(2)} available, about $${expected.toFixed(2)} needed`);

    const r = await createCJOrder(order, lines, { sandbox: opts.sandbox });
    await updateOrder(
      orderId,
      {
        status: "purchased",
        supplierOrderRef: r.cjOrderId,
        supplierCost: r.orderAmount,
        adminNote: [order.adminNote, `CJ order ${r.cjOrderId} · ${r.logisticName} · shipping $${r.shipping.toFixed(2)}${opts.sandbox ? " · SANDBOX" : ""}`]
          .filter(Boolean)
          .join("\n"),
      },
      "Sent to CJ automatically",
    );
    return { ok: true, cjOrderId: r.cjOrderId };
  } catch (err) {
    const msg = (err as Error).message;
    await updateOrder(orderId, { status: "supplier_error", supplierOrderRef: undefined, adminNote: [order.adminNote, `CJ error: ${msg}`].filter(Boolean).join("\n") }, msg.slice(0, 280));
    return { ok: false, error: msg };
  }
}

// Called when Whish confirms a payment (or by the owner from the dashboard).
export async function markPaidAndFulfill(orderId: string, paymentRef: string, opts: { sandbox?: boolean } = {}) {
  const order = await getOrder(orderId);
  if (!order) return { ok: false, error: "Order not found" };
  if (order.status === "awaiting_payment") {
    await updateOrder(orderId, { status: "paid", paymentRef }, `Paid with Whish (${paymentRef})`);
  }
  return fulfillOrder(orderId, opts);
}
