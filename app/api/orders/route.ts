import { ensurePricing } from "@/lib/pricing-store";
import { NextResponse } from "next/server";
import { getProduct } from "@/lib/products";
import { createOrder, newOrderId } from "@/lib/orders";
import { DELIVERY, WHISH_ENABLED } from "@/lib/config";
import { createWhishPayment, whishConfigured } from "@/lib/whish";
import { variantLabel, type Order, type OrderItem } from "@/lib/types";

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  await ensurePricing();
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const c = body?.customer ?? {};
  const customer = {
    name: str(c.name, 120),
    phone: str(c.phone, 40),
    email: str(c.email, 160) || undefined,
    city: str(c.city, 80),
    address: str(c.address, 500),
    notes: str(c.notes, 500) || undefined,
  };
  if (!customer.name || !customer.address || !customer.city) {
    return NextResponse.json({ error: "Please fill in your name, region and address." }, { status: 400 });
  }
  if (customer.phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }

  // Prices always come from our catalog, never from the browser.
  const items: OrderItem[] = [];
  for (const raw of Array.isArray(body.items) ? body.items.slice(0, 50) : []) {
    const p = getProduct(String(raw.productId));
    const qty = Math.max(1, Math.min(10, Math.floor(Number(raw.qty) || 1)));
    if (!p) continue;
    const v = p.variants?.length ? p.variants.find((x) => x.vid === String(raw.vid ?? "")) : undefined;
    if (p.variants?.length && !v) {
      return NextResponse.json({ error: `Please choose a size/colour for “${p.title}”.` }, { status: 400 });
    }
    items.push({
      productId: p.id,
      title: p.title,
      image: v?.image ?? p.images[0],
      price: v?.price ?? p.price,
      cost: v?.cost ?? p.cost,
      qty,
      supplier: p.supplier,
      supplierUrl: p.supplierUrl,
      vid: v?.vid,
      variant: v ? variantLabel(v) : undefined,
      sku: v?.sku ?? p.supplierSku,
    });
  }
  if (!items.length) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });

  const subtotal = +items.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2);
  const delivery = subtotal >= DELIVERY.freeAbove ? 0 : DELIVERY.fee;
  const now = new Date().toISOString();
  // Online Whish payment: the order waits for the payment, then goes to CJ automatically.
  const online = WHISH_ENABLED && whishConfigured();
  const firstStatus = online ? "awaiting_payment" : "pending";
  const order: Order = {
    id: newOrderId(),
    createdAt: now,
    updatedAt: now,
    status: firstStatus,
    customer,
    payment: online || body.payment === "whish" ? "whish" : "cod",
    items,
    subtotal,
    delivery,
    total: +(subtotal + delivery).toFixed(2),
    history: [{ at: now, status: firstStatus }],
  };
  try {
    await createOrder(order);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
  if (online) {
    try {
      const pay = await createWhishPayment(order, new URL(req.url).origin);
      return NextResponse.json({ id: order.id, payUrl: pay.payUrl });
    } catch (err) {
      return NextResponse.json({ error: "Online payment is unavailable right now. Please try again in a moment." }, { status: 502 });
    }
  }
  return NextResponse.json({ id: order.id });
}
