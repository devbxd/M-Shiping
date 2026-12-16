import { NextResponse } from "next/server";
import { verifyWhishPayment, whishConfigured } from "@/lib/whish";
import { markPaidAndFulfill } from "@/lib/fulfillment";
import { getOrder } from "@/lib/orders";

// Whish calls this (or redirects the customer here) after a payment.
// The payment is re-checked with Whish's API before anything is sent to CJ.
async function handle(req: Request) {
  if (!whishConfigured()) return NextResponse.json({ error: "Whish Pay not configured" }, { status: 503 });
  const url = new URL(req.url);
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const paymentRef = String(body.paymentRef ?? body.reference ?? url.searchParams.get("ref") ?? "");
  if (!paymentRef) return NextResponse.json({ error: "missing payment reference" }, { status: 400 });

  const check = await verifyWhishPayment(paymentRef);
  if (!check.paid || !check.orderId) return NextResponse.json({ ok: false, paid: false });

  const order = await getOrder(check.orderId);
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  if (check.amount !== undefined && Math.abs(check.amount - order.total) > 0.01) {
    return NextResponse.json({ error: "amount mismatch" }, { status: 400 });
  }
  const r = await markPaidAndFulfill(order.id, paymentRef);
  if (req.method === "GET") return NextResponse.redirect(new URL(`/order/${order.id}`, url));
  return NextResponse.json(r);
}

export const GET = handle;
export const POST = handle;
