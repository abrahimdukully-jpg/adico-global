"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw new Error("Email or password is incorrect. Please try again.");
      const { data: role, error: roleError } = await supabase.rpc("current_role");
      if (roleError || !role) {
        await supabase.auth.signOut();
        throw new Error("We could not verify your ADICo Global account role. Please contact support.");
      }
      if (role === "admin") {
        router.replace("/admin/inventory");
      } else if (role === "retailer") {
        const { data: currentUser } = await supabase.auth.getUser();
        const { data: supplierApplication } = await supabase.from("supplier_applications").select("id").eq("user_id", currentUser.user?.id ?? "").maybeSingle();
        router.replace(supplierApplication ? "/supplier/application" : "/retailer/sales");
      } else if (role === "regional_rep") {
        router.replace("/regional");
      } else if (role === "supplier") {
        router.replace("/supplier/products");
      } else if (role === "customer") {
        router.replace("/account");
      } else {
        await supabase.auth.signOut();
        throw new Error("This account does not have an active ADICo Global portal role. Please contact ADICo support.");
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="inventory-form" style={{maxWidth:"480px",marginTop:"24px"}}>
    <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
    {error && <p role="alert" style={{color:"#b45309"}}>{error}</p>}
    <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Log in"}</button>
  </form>;
}
