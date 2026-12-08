// Payments with Razorpay Checkout (UPI, cards, wallets, net banking). The server sets the prices, creates the
// order and checks Razorpay's signed result before anything unlocks; the app only opens the payment window.
import { Platform } from "react-native";
import { getJson, postJson } from "./api";

export type ProductId = "premium_month" | "premium_year" | "match_report" | "chat_pack";
export type Product = { id: ProductId; amount: number; premium_days?: number | null; chat_credits?: number | null; match_credits?: number | null };
export type Limits = { reading: number; chat: number };
export type BillingConfig = { enabled: boolean; key_id: string | null; currency: string; products: Product[]; limits?: { free: Limits; premium: Limits } };
export type Plan = {
  premium: boolean; premium_until: string | null; chat_credits: number; match_credits: number;
  unlimited?: boolean; billing?: boolean; match_report?: boolean;
};

export const getBillingConfig = () => getJson<BillingConfig>("/billing/config");
export const getPlan = () => getJson<Plan>("/billing/me");

/** Free-plan locks apply only once payments are open, and never to Premium or exempt accounts. */
export const isLocked = (plan: Plan | undefined | null) => Boolean(plan?.billing && !plan.premium && !plan.unlimited);

export const rupees = (paise: number) => `₹${Math.round(paise / 100)}`;

type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: () => void) => void };

let checkoutScript: Promise<void> | null = null;
/** Razorpay's checkout script; started when the Premium page opens, so Buy does not wait for it. */
export function loadCheckout(): Promise<void> {
  if (Platform.OS !== "web") return Promise.resolve();
  const w = globalThis as unknown as { Razorpay?: RazorpayCtor; document?: Document };
  if (w.Razorpay) return Promise.resolve();
  if (!checkoutScript) {
    checkoutScript = new Promise((resolve, reject) => {
      const tag = w.document!.createElement("script");
      tag.src = "https://checkout.razorpay.com/v1/checkout.js";
      tag.onload = () => resolve();
      tag.onerror = () => { checkoutScript = null; reject(new Error("checkout")); };
      w.document!.head.appendChild(tag);
    });
  }
  return checkoutScript;
}

export type BuyOutcome = "paid" | "pending" | "cancelled";

/** Opens Razorpay for one product. "pending" = paid but Razorpay has not confirmed yet (unlocks shortly). */
export async function buy(product: ProductId, title: string, description: string): Promise<{ outcome: BuyOutcome; plan?: Plan }> {
  if (Platform.OS !== "web") throw Object.assign(new Error("web only"), { code: "WEB_ONLY" });
  // The order and the checkout script load at the same time.
  const [order] = await Promise.all([
    postJson<{ order_id: string; amount: number; currency: string; key_id: string; name: string; email: string }>("/billing/order", { product }),
    loadCheckout(),
  ]);
  const Razorpay = (globalThis as unknown as { Razorpay: RazorpayCtor }).Razorpay;
  const paid = await new Promise<RazorpayResult | null>((resolve) => {
    const checkout = new Razorpay({
      key: order.key_id, order_id: order.order_id, amount: order.amount, currency: order.currency,
      name: title, description,
      prefill: { name: order.name, email: order.email },
      theme: { color: "#7059E0" },
      handler: (result: RazorpayResult) => resolve(result),
      modal: { ondismiss: () => resolve(null), confirm_close: true },
    });
    checkout.on("payment.failed", () => undefined); // Razorpay shows the failure and lets the user retry
    checkout.open();
  });
  if (!paid) return { outcome: "cancelled" };
  const result = await postJson<Plan & { settled: boolean }>("/billing/verify", {
    order_id: paid.razorpay_order_id, payment_id: paid.razorpay_payment_id, signature: paid.razorpay_signature,
  });
  return { outcome: result.settled ? "paid" : "pending", plan: result };
}
