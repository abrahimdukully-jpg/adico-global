import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function validSignature(rawBody: string, timestamp: string, header: string, secret: string) {
  const timestampMs = Number(timestamp);
  if (!Number.isFinite(timestampMs) || Math.abs(Date.now() - timestampMs) > 5 * 60 * 1000) return false;
  const payload = "v1." + timestamp + "." + rawBody;
  const expected = "v1=" + createHmac("sha256", secret).update(payload, "utf8").digest("hex");
  return header.split(",").some(candidate => {
    const value = candidate.trim();
    const a = Buffer.from(value);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

export async function POST(request: Request) {
  const secret = process.env.REVOLUT_WEBHOOK_SECRET;
  const apiKey = process.env.REVOLUT_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !apiKey || !url || !serviceKey) return NextResponse.json({ error: "Webhook configuration unavailable." }, { status: 503 });

  const rawBody = await request.text();
  const timestamp = request.headers.get("Revolut-Request-Timestamp") ?? "";
  const signature = request.headers.get("Revolut-Signature") ?? "";
  if (!validSignature(rawBody, timestamp, signature, secret)) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });

  let event: { event?: string; order_id?: string };
  try { event = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Invalid payload." }, { status: 400 }); }
  if (!event.order_id || !["ORDER_COMPLETED", "ORDER_FAILED", "ORDER_CANCELLED"].includes(event.event ?? "")) {
    return new Response(null, { status: 204 });
  }

  const sandbox = process.env.REVOLUT_ENVIRONMENT === "sandbox";
  const apiBase = sandbox ? "https://sandbox-merchant.revolut.com/api" : "https://merchant.revolut.com/api";
  const providerResponse = await fetch(apiBase + "/orders/" + encodeURIComponent(event.order_id), {
    headers: { "Authorization": "Bearer " + apiKey, "Revolut-Api-Version": "2026-04-20" }, cache: "no-store"
  });
  if (!providerResponse.ok) return NextResponse.json({ error: "Could not verify provider order." }, { status: 502 });
  const providerOrder = await providerResponse.json();
  const db = createSupabaseClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: attempt } = await db.from("payment_attempts").select("id,order_id,amount_minor,currency_code").eq("provider_order_id", event.order_id).maybeSingle();
  if (!attempt) return new Response(null, { status: 204 });

  const verified = providerOrder.state === "completed"
    && Number(providerOrder.amount) === Number(attempt.amount_minor)
    && providerOrder.currency === attempt.currency_code
    && event.event === "ORDER_COMPLETED";
  if (verified) {
    await db.from("payment_attempts").update({ status: "completed", provider_state: providerOrder.state, webhook_event: event.event, updated_at: new Date().toISOString() }).eq("id", attempt.id);
    await db.from("customer_orders").update({ payment_status: "paid", status: "paid", updated_at: new Date().toISOString() }).eq("id", attempt.order_id);
  } else if (["failed", "cancelled"].includes(String(providerOrder.state))) {
    await db.from("payment_attempts").update({ status: providerOrder.state, provider_state: providerOrder.state, webhook_event: event.event, updated_at: new Date().toISOString() }).eq("id", attempt.id);
    await db.from("customer_orders").update({ payment_status: "failed", status: "payment_failed", updated_at: new Date().toISOString() }).eq("id", attempt.order_id);
  }
  return new Response(null, { status: 204 });
}
