import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Order payment status | ADICo Global",
  description: "Check the payment status of your ADICo Global order."
};

export default async function CheckoutReturnPage({
  searchParams
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderNumber } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  if (!orderNumber || !/^AD-[A-Z0-9]{8}$/.test(orderNumber)) {
    return <main className="form-page"><article className="form-card">
      <h1>We could not identify your order</h1>
      <p>Sign in to ADICo Global and check your order details, or contact our sales team for assistance.</p>
      <Link href="/catalogue">Return to the catalogue</Link>
    </article></main>;
  }

  const { data: order } = await supabase
    .from("customer_orders")
    .select("order_number,payment_status,status,currency_code,total,created_at")
    .eq("order_number", orderNumber)
    .eq("customer_profile_id", user.id)
    .maybeSingle();

  if (!order) {
    return <main className="form-page"><article className="form-card">
      <h1>Order not found</h1>
      <p>We could not find this order in your account. If you have just completed payment, allow a moment for the payment provider to notify ADICo.</p>
      <Link href="/catalogue">Return to the catalogue</Link>
    </article></main>;
  }

  const paid = order.payment_status === "paid";
  const failed = order.payment_status === "failed";
  const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency_code }).format(Number(order.total));

  return <main className="form-page"><article className="form-card">
    <p className="eyebrow">ADICo Global · Order update</p>
    <h1>{paid ? "Payment confirmed" : failed ? "Payment not completed" : "Payment is being confirmed"}</h1>
    <p className="form-intro">{paid
      ? "Revolut has confirmed your payment. Your order is recorded in your ADICo account."
      : failed
        ? "The payment provider did not complete this payment. Your order has not been marked as paid."
        : "Your return from the payment provider has been received. We are waiting for the verified payment notification before marking your order as paid."}</p>
    <p><strong>Order reference:</strong> {order.order_number}</p>
    <p><strong>Order total:</strong> {amount}</p>
    <p><strong>Payment status:</strong> {paid ? "Paid" : failed ? "Failed" : "Pending confirmation"}</p>
    <p className="catalogue-status">If the status is pending, refresh this page after a short time. ADICo updates payment status only after verifying the payment provider's notification.</p>
    <p><Link href="/catalogue">Continue shopping</Link></p>
    <p><Link href="/">Return to ADICo Global</Link></p>
  </article></main>;
}
