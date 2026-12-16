import type { Order } from "./types";

// Whish Pay integration point.
// Whish shares its merchant API documentation and keys once the merchant account is approved
// (Whish app > Business > Activate Whish Pay). Until then nothing here talks to Whish, and the
// checkout keeps the manual flow (see WHISH_ENABLED in lib/config.ts).
//
// What must be filled in from their docs:
//  1. createWhishPayment: create a payment for order.total (USD) with order.id as reference and
//     a return URL (/order/<id>), and return the page where the customer pays.
//  2. verifyWhishPayment: ask Whish's API whether a payment is really completed. Never trust the
//     browser redirect alone: the order is only sent to CJ after this server-side check.

export const whishConfigured = () => !!(process.env.WHISH_API_KEY && process.env.WHISH_API_SECRET);

export async function createWhishPayment(order: Order, siteUrl: string): Promise<{ payUrl: string; paymentRef: string }> {
  if (!whishConfigured()) throw new Error("Whish Pay is not configured yet");
  void order;
  void siteUrl;
  throw new Error("Whish Pay API not wired yet: add the calls from Whish's merchant documentation here");
}

export async function verifyWhishPayment(paymentRef: string): Promise<{ paid: boolean; orderId?: string; amount?: number }> {
  if (!whishConfigured()) throw new Error("Whish Pay is not configured yet");
  void paymentRef;
  throw new Error("Whish Pay API not wired yet: add the status check from Whish's merchant documentation here");
}
