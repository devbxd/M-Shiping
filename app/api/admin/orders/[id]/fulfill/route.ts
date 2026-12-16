import { NextResponse } from "next/server";
import { ensurePricing } from "@/lib/pricing-store";
import { fulfillOrder } from "@/lib/fulfillment";
import { getOrder, updateOrder } from "@/lib/orders";

// Dashboard: send an order to CJ by hand (retry after an error, or for a manual Whish payment).
// Body: { markPaid?: boolean, sandbox?: boolean }
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensurePricing();
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (body.markPaid && ["pending", "confirmed", "awaiting_payment"].includes(order.status)) {
    await updateOrder(id, { status: "paid" }, "Marked as paid from the dashboard");
  }
  const r = await fulfillOrder(id, { sandbox: !!body.sandbox, force: true });
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
