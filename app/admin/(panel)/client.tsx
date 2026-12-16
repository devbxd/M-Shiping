"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Order, OrderStatus } from "@/lib/types";

export function LogoutButton() {
  return (
    <button
      className="text-btn"
      style={{ color: "#8b857a", textAlign: "left" }}
      onClick={async () => {
        await fetch("/api/admin/login", { method: "DELETE" });
        location.href = "/admin/login";
      }}
    >
      Sign out
    </button>
  );
}

// Next step for each status, with the button label shown to the admin.
const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  pending: { to: "confirmed", label: "Validate order" },
  confirmed: { to: "purchased", label: "Mark as bought from supplier" },
  purchased: { to: "shipped", label: "Mark as shipped" },
  shipped: { to: "delivered", label: "Mark as delivered" },
};

export function OrderActions({ order }: { order: Order }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState(order.supplierOrderRef ?? "");
  const [tracking, setTracking] = useState(order.tracking ?? "");
  const [note, setNote] = useState(order.adminNote ?? "");
  const [saved, setSaved] = useState(false);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    setSaved(false);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (res.ok) {
      setSaved(true);
      router.refresh();
    } else alert("Could not save");
  }

  const next = NEXT[order.status];
  const cjItems = order.items.every((i) => i.supplier === "cj");
  const canSendToCJ =
    cjItems &&
    ["paid", "supplier_error", "pending", "confirmed", "awaiting_payment"].includes(order.status) &&
    (!order.supplierOrderRef || order.supplierOrderRef.startsWith("sending:"));
  const [cjMsg, setCjMsg] = useState("");

  async function sendToCJ() {
    const needsPayment = ["pending", "confirmed", "awaiting_payment"].includes(order.status);
    if (needsPayment && !confirm("Has the customer really paid? This will order and pay the items at CJ from your wallet.")) return;
    setBusy(true);
    setCjMsg("");
    const res = await fetch(`/api/admin/orders/${order.id}/fulfill`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markPaid: needsPayment }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    setCjMsg(res.ok ? `Sent to CJ (order ${json.cjOrderId})` : json.error ?? "CJ order failed");
    router.refresh();
  }
  const closed = order.status === "cancelled" || order.status === "delivered";

  return (
    <div className="admin-box">
      <span className="eyebrow">Actions</span>
      {order.status === "supplier_error" && (
        <p className="error" style={{ whiteSpace: "pre-wrap" }}>
          The automatic CJ order failed. Check the note below (often: CJ wallet too low), fix it, then press Send to CJ.
        </p>
      )}
      <div className="actions">
        {canSendToCJ && (
          <button className="btn" disabled={busy} onClick={sendToCJ}>
            Send to CJ
          </button>
        )}
        {next && (
          <button className="btn" disabled={busy} onClick={() => patch({ status: next.to, supplierOrderRef: ref, tracking })}>
            {next.label}
          </button>
        )}
        {!closed && (
          <button
            className="btn danger"
            disabled={busy}
            onClick={() => {
              const why = prompt("Reason for cancelling (optional)") ?? undefined;
              if (why !== undefined) patch({ status: "cancelled", note: why });
            }}
          >
            Cancel
          </button>
        )}
        {order.status === "cancelled" && (
          <button className="btn ghost" disabled={busy} onClick={() => patch({ status: "pending", note: "Reopened" })}>
            Reopen
          </button>
        )}
      </div>
      {cjMsg && <p style={{ fontSize: 13, margin: 0 }}>{cjMsg}</p>}
      <div className="field">
        <label>Supplier order no.</label>
        <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. AliExpress 8123…" />
      </div>
      <div className="field">
        <label>Tracking</label>
        <input value={tracking} onChange={(e) => setTracking(e.target.value)} />
      </div>
      <div className="field">
        <label>Internal note</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div className="actions">
        <button
          className="btn ghost"
          disabled={busy}
          onClick={() => patch({ supplierOrderRef: ref, tracking, adminNote: note })}
        >
          Save details
        </button>
        {saved && <span className="muted" style={{ alignSelf: "center", fontSize: 13 }}>Saved</span>}
      </div>
    </div>
  );
}
