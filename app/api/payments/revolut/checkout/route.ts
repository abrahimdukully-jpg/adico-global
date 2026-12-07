import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CartLine = { productId: string; quantity: number };

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Server payment configuration is incomplete.");
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function POST(request: Request) {
  const userClient = await createClient();
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in before checkout." }, { status: 401 });

  const secret = process.env.REVOLUT_SECRET_KEY;
  const webhookSecret = process.env.REVOLUT_WEBHOOK_SECRET;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !webhookSecret || !serviceKey) {
    return NextResponse.json({ error: "Online checkout is being configured. Please try again later." }, { status: 503 });
  }

  let body: { items?: CartLine[]; customerName?: string; customerEmail?: string; deliveryAddress?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 }); }
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length || items.length > 30 || items.some(i => !i.productId || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 100)) {
    return NextResponse.json({ error: "Your cart contains invalid items or quantities." }, { status: 400 });
  }
  const customerName = String(body.customerName ?? "").trim().slice(0, 120);
  const customerEmail = String(body.customerEmail ?? user.email ?? "").trim().toLowerCase().slice(0, 254);
  const deliveryAddress = String(body.deliveryAddress ?? "").trim().slice(0, 1000);
  if (!customerName || !customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || !deliveryAddress) {
    return NextResponse.json({ error: "Enter your name, valid email address and delivery address." }, { status: 400 });
  }

  const db = adminClient();
  const { data: profile, error: profileError } = await db.from("profiles").select("role,country_code").eq("id", user.id).maybeSingle();
  if (profileError || !profile || profile.role !== "customer" || !["LR", "NO"].includes(String(profile.country_code).toUpperCase())) {
    return NextResponse.json({ error: "Checkout is available to verified customer accounts in supported local markets." }, { status: 403 });
  }
  const countryCode = String(profile.country_code).toUpperCase();
  const productIds = [...new Set(items.map(i => i.productId))];
  const [{ data: products, error: productsError }, { data: prices, error: pricesError }] = await Promise.all([
    db.from("products").select("id,name,is_active,available_countries").in("id", productIds),
    db.from("country_product_prices").select("product_id,currency_code,retail_price").eq("country_code", countryCode).eq("is_active", true).in("product_id", productIds)
  ]);
  if (productsError || pricesError || !products || !prices || products.length !== productIds.length || prices.length !== productIds.length) {
    return NextResponse.json({ error: "One or more products are not priced and approved for your country yet." }, { status: 409 });
  }
  const priceMap = new Map(prices.map(p => [p.product_id, p]));
  const currency = prices[0].currency_code;
  if (!prices.every(p => p.currency_code === currency)) return NextResponse.json({ error: "Your cart must use one local currency." }, { status: 409 });
  const lines = items.map(item => {
    const product = products.find(p => p.id === item.productId);
    const price = priceMap.get(item.productId);
    if (!product?.is_active || !product.available_countries?.includes(countryCode) || !price) return null;
    const unitPrice = Number(price.retail_price);
    return { productId: item.productId, name: product.name, quantity: item.quantity, unitPrice, lineTotal: Number((unitPrice * item.quantity).toFixed(2)) };
  });
  if (lines.some(line => !line)) return NextResponse.json({ error: "A product is not available in your local market." }, { status: 409 });
  const safeLines = lines as NonNullable<(typeof lines)[number]>[];
  const subtotal = Number(safeLines.reduce((sum, line) => sum + line.lineTotal, 0).toFixed(2));
  const total = subtotal;
  const amountMinor = Math.round(total * 100);
  const orderId = randomUUID();
  const orderNumber = "AD-" + randomUUID().slice(0, 8).toUpperCase();

  const { error: orderError } = await db.from("customer_orders").insert({
    id: orderId, order_number: orderNumber, customer_profile_id: user.id, country_code: countryCode,
    currency_code: currency, subtotal, delivery_fee: 0, total, customer_name: customerName,
    customer_email: customerEmail, delivery_address: deliveryAddress
  });
  if (orderError) {
    console.error("ADICo order creation failed", orderError.code);
    return NextResponse.json({ error: "We could not create your order. Please try again." }, { status: 500 });
  }
  const { error: itemsError } = await db.from("customer_order_items").insert(safeLines.map(line => ({
    order_id: orderId, product_id: line.productId, product_name: line.name, quantity: line.quantity,
    unit_price: line.unitPrice, line_total: line.lineTotal
  })));
  if (itemsError) {
    await db.from("customer_orders").update({ status: "cancelled", payment_status: "failed" }).eq("id", orderId);
    console.error("ADICo order item creation failed", itemsError.code);
    return NextResponse.json({ error: "We could not save your order items." }, { status: 500 });
  }

  const environment = process.env.REVOLUT_ENVIRONMENT === "sandbox" ? "sandbox" : "production";
  const apiBase = environment === "sandbox" ? "https://sandbox-merchant.revolut.com/api" : "https://merchant.revolut.com/api";
  const origin = new URL(request.url).origin;
  let revolutResponse: Response;
  try {
    revolutResponse = await fetch(apiBase + "/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + secret, "Revolut-Api-Version": "2026-04-20" },
      body: JSON.stringify({
        amount: amountMinor, currency, description: "ADICo Global order " + orderNumber,
        redirect_url: origin + "/checkout/return?order=" + encodeURIComponent(orderNumber),
        merchant_order_data: { reference: orderNumber }
      }),
      cache: "no-store"
    });
  } catch {
    await db.from("customer_orders").update({ status: "payment_failed", payment_status: "failed" }).eq("id", orderId);
    return NextResponse.json({ error: "The payment provider could not be reached. Your order was not charged." }, { status: 502 });
  }
  const payment = await revolutResponse.json().catch(() => ({}));
  if (!revolutResponse.ok || !payment.id || !payment.checkout_url) {
    await db.from("customer_orders").update({ status: "payment_failed", payment_status: "failed" }).eq("id", orderId);
    console.error("Revolut order creation rejected", revolutResponse.status);
    return NextResponse.json({ error: "The payment provider could not create checkout. Please try again later." }, { status: 502 });
  }
  const { error: paymentError } = await db.from("payment_attempts").insert({
    order_id: orderId, provider: "revolut", provider_order_id: payment.id, checkout_url: payment.checkout_url,
    amount_minor: amountMinor, currency_code: currency, status: "pending", provider_state: payment.state ?? "pending"
  });
  if (paymentError) {
    console.error("ADICo payment attempt persistence failed", paymentError.code);
    return NextResponse.json({ error: "Checkout was created but could not be safely recorded. Contact ADICo before attempting payment again." }, { status: 500 });
  }
  return NextResponse.json({ orderNumber, checkoutUrl: payment.checkout_url });
}
