"use client";

import { useState } from "react";

export default function RevolutWebhookSetupPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  async function register() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/admin/revolut-webhook", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Webhook registration failed.");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Webhook registration failed.");
    } finally {
      setLoading(false);
    }
  }

  async function copySecret() {
    if (!result?.signingSecret) return;
    await navigator.clipboard.writeText(result.signingSecret);
    alert("Signing secret copied. Paste it into Vercel as REVOLUT_WEBHOOK_SECRET.");
  }

  return (
    <main style={{ maxWidth: 760, margin: "48px auto", padding: 24 }}>
      <p style={{ color: "#b45309", fontWeight: 700, letterSpacing: 2, fontSize: 12 }}>ADICO GLOBAL · ADMINISTRATION</p>
      <h1 style={{ fontSize: 32, margin: "12px 0" }}>Revolut webhook setup</h1>
      <p style={{ lineHeight: 1.7 }}>This securely checks your Revolut production account for an existing ADICo webhook. If one is not registered, it creates it. The signing secret is shown only to the signed-in administrator and is never written to application logs.</p>
      <div style={{ background: "#f4f4f5", color: "#18181b", padding: 18, borderRadius: 12, margin: "24px 0" }}>
        <strong>Endpoint</strong>
        <p style={{ overflowWrap: "anywhere" }}>https://adico-global.com/api/payments/revolut/webhook</p>
        <strong>Events</strong>
        <p>ORDER_COMPLETED, ORDER_AUTHORISED, ORDER_CANCELLED</p>
        <strong>Environment</strong>
        <p>Production</p>
      </div>
      <button onClick={register} disabled={loading} style={{ background: "#123b70", color: "white", border: 0, borderRadius: 8, padding: "14px 20px", fontWeight: 700, cursor: loading ? "wait" : "pointer" }}>
        {loading ? "Checking Revolut and registering…" : "Register / verify webhook"}
      </button>
      {error && <p role="alert" style={{ color: "#b91c1c", marginTop: 20 }}>{error}</p>}
      {result && (
        <section style={{ border: "1px solid #16a34a", borderRadius: 12, padding: 20, marginTop: 24 }}>
          <h2 style={{ fontSize: 22 }}>{result.created ? "Webhook registered" : "Existing webhook found"}</h2>
          <p>Revolut webhook ID: <code>{result.webhookId}</code></p>
          <p>Registered URL: <code>{result.url}</code></p>
          <p>Events: {(result.events || []).join(", ")}</p>
          <p style={{ fontWeight: 700, marginTop: 18 }}>Signing secret — keep private</p>
          <div style={{ overflowWrap: "anywhere", background: "#f4f4f5", color: "#18181b", padding: 12, borderRadius: 8, fontFamily: "monospace" }}>{result.signingSecret}</div>
          <button onClick={copySecret} style={{ marginTop: 12, background: "#166534", color: "white", border: 0, borderRadius: 8, padding: "12px 18px", fontWeight: 700 }}>Copy signing secret</button>
          <p style={{ marginTop: 18, lineHeight: 1.7 }}>Next: add the copied value in Vercel → Project → Settings → Environment Variables as <code>REVOLUT_WEBHOOK_SECRET</code>, target <strong>Production</strong>, type <strong>Encrypted</strong>. Then redeploy the latest production deployment.</p>
          <p style={{ color: "#b91c1c", fontWeight: 700 }}>Do not send the signing secret in chat or share a screenshot showing it.</p>
        </section>
      )}
    </main>
  );
}
