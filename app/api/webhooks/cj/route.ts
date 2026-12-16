import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getOrder, updateOrder } from "@/lib/orders";

// CJ pushes order and tracking updates here (set up once with POST /webhook/set).
// Signature: header "sign" = Base64(HMAC-SHA256(key = CJ openId, message = raw body)).
export async function POST(req: Request) {
  const raw = await req.text();
  const openId = process.env.CJ_OPEN_ID;
  if (!openId) return NextResponse.json({ error: "CJ_OPEN_ID not set" }, { status: 503 });
  const expected = crypto.createHmac("sha256", openId).update(raw).digest("base64");
  const sign = req.headers.get("sign") ?? "";
  if (sign.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expected))) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }

  const msg = JSON.parse(raw || "{}");
  const p = msg.params ?? {};
  const orderNumber = p.orderNumber ?? p.storeOrderNumbers?.[0];
  const order = orderNumber ? await getOrder(String(orderNumber)) : undefined;
  if (!order) return NextResponse.json({ ok: true, ignored: true }); // not one of ours

  const tracking = p.trackNumber ?? p.trackingNumber;
  const trackingUrl = p.trackingUrl;
  const cjStatus = String(p.orderStatus ?? "").toUpperCase();
  const delivered = cjStatus === "DELIVERED" || Number(p.trackingStatus) === 12;
  const shipped = delivered || cjStatus === "SHIPPED" || !!tracking;

  const status = delivered ? "delivered" : shipped && order.status === "purchased" ? "shipped" : undefined;
  await updateOrder(
    order.id,
    {
      ...(tracking ? { tracking: String(tracking) } : {}),
      ...(trackingUrl ? { trackingUrl: String(trackingUrl) } : {}),
      ...(status && status !== order.status ? { status } : {}),
    },
    status ? `CJ: ${cjStatus || "tracking update"}` : undefined,
  );
  return NextResponse.json({ ok: true }); // CJ wants a 200 within 3 seconds
}
