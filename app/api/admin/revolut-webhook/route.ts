import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const API_BASE = "https://merchant.revolut.com/api";
const API_VERSION = "2026-03-12";
const WEBHOOK_URL = "https://adico-global.com/api/payments/revolut/webhook";
const EVENTS = ["ORDER_COMPLETED", "ORDER_AUTHORISED", "ORDER_CANCELLED"];

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { data: role, error: roleError } = await supabase.rpc("current_role");
  if (roleError || role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

  const apiKey = process.env.REVOLUT_SECRET_KEY;
  if (!apiKey) return NextResponse.json({ error: "REVOLUT_SECRET_KEY is not configured." }, { status: 503 });

  const headers = {
    Authorization: "Bearer " + apiKey,
    "Revolut-Api-Version": API_VERSION,
    "Content-Type": "application/json",
  };

  try {
    const listResponse = await fetch(API_BASE + "/webhooks", { method: "GET", headers, cache: "no-store" });
    if (!listResponse.ok) {
      console.error("Revolut webhook list failed", listResponse.status);
      return NextResponse.json({ error: "Revolut could not list existing webhooks. No registration was attempted.", providerStatus: listResponse.status }, { status: 502 });
    }
    const list = await listResponse.json();
    const existing = Array.isArray(list.webhooks) ? list.webhooks.find((item: any) => item.url === WEBHOOK_URL) : undefined;

    let webhook: any;
    let created = false;
    if (existing?.id) {
      const detailResponse = await fetch(API_BASE + "/webhooks/" + encodeURIComponent(existing.id), { headers, cache: "no-store" });
      if (!detailResponse.ok) {
        console.error("Revolut webhook detail failed", detailResponse.status);
        return NextResponse.json({ error: "A webhook already exists, but its details could not be retrieved.", providerStatus: detailResponse.status }, { status: 502 });
      }
      webhook = await detailResponse.json();
    } else {
      const createResponse = await fetch(API_BASE + "/webhooks", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: WEBHOOK_URL, events: EVENTS }),
        cache: "no-store",
      });
      if (!createResponse.ok) {
        const providerMessage = await createResponse.text();
        console.error("Revolut webhook create failed", createResponse.status, providerMessage.slice(0, 500));
        return NextResponse.json({ error: "Revolut rejected webhook registration.", providerStatus: createResponse.status }, { status: 502 });
      }
      webhook = await createResponse.json();
      created = true;
    }

    if (!webhook?.id || !webhook?.signing_secret || webhook.url !== WEBHOOK_URL) {
      return NextResponse.json({ error: "Revolut returned incomplete webhook details. Do not configure the endpoint yet." }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      created,
      webhookId: webhook.id,
      url: webhook.url,
      events: webhook.events,
      signingSecret: webhook.signing_secret,
      instruction: "Copy signingSecret into Vercel as REVOLUT_WEBHOOK_SECRET (Production), then redeploy. Keep this value private.",
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Revolut webhook registration request failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Could not complete Revolut webhook registration." }, { status: 502 });
  }
}
